# API de envio por chave

Estado: proposta, aguardando revisão. Nada aqui está implementado.

## Objetivo

Permitir que sistemas e scripts enviem e-mail pelo ness.mail com uma chamada HTTP e uma chave, como hoje se faz com `POST /emails` do Resend. O envio passa pelos provedores já configurados (Resend, Brevo, Mailjet, Cloudflare, SMTP), com a cota, as tentativas e o rastro de entrega que o ness.mail já tem.

Decisão do dono: **cada chave vale para uma caixa de entrada só**. Chave por domínio fica para uma segunda versão.

## Fora do escopo da versão 1

- Anexos (exigem o modo de anexos em R2).
- Agendamento (`scheduled_at`), envio em lote, templates e variáveis.
- Webhooks de saída para o sistema chamador.
- Receber ou ler e-mail pela API.
- Chave por domínio, escopos além de "enviar" e limites por chave configuráveis na interface.

O que já existe e esta API reaproveita: `saveDraft` e `sendDraft` (`src/worker/services/send.ts`), o endereço de origem validado por `fromAddressFor`, as cotas por provedor (`services/quota.ts`) e o status de entrega vindo dos webhooks dos provedores (`delivered`, `bounced`, `complained`).

## Princípios

1. **A chave é uma credencial de servidor.** Nunca vai para o navegador. Requisição com cabeçalho `Origin` é recusada.
2. **Acesso só por vínculo, como no resto do produto.** A chave pertence a um usuário e a uma caixa; vale enquanto esse usuário estiver ativo e continuar membro da caixa com `can_send`. Sem isso, a chave para de funcionar sozinha.
3. **Só o hash é guardado.** A chave aparece uma vez, na criação.
4. **Reenvio seguro.** Uma `Idempotency-Key` repetida nunca gera um segundo e-mail.

## Chave

Formato: `nm_` + 32 bytes aleatórios em base64url (`randomToken`). Guarda-se o SHA-256 (`sha256Hex`) e os 8 primeiros caracteres como prefixo de exibição.

Migração `0010_api_keys.sql` (e o mesmo no esquema inicial, como as demais migrações do repositório):

```sql
CREATE TABLE api_keys (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  key_prefix TEXT NOT NULL,
  mailbox_id INTEGER NOT NULL REFERENCES mailboxes (id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER,
  revoked_at INTEGER
);
CREATE INDEX api_keys_mailbox ON api_keys (mailbox_id);

CREATE TABLE api_idempotency (
  key_id INTEGER NOT NULL REFERENCES api_keys (id) ON DELETE CASCADE,
  idem_key TEXT NOT NULL,
  request_hash TEXT NOT NULL,
  message_id INTEGER,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (key_id, idem_key)
);
```

Quem cria: qualquer usuário com `can_send` na caixa cria chaves para ela; o administrador lista e revoga todas. Criar, revogar e usar pela primeira vez gravam em `audit_log` (`apikey.created`, `apikey.revoked`), sem o valor da chave.

Rotas de gestão (sessão e CSRF normais, não a chave):

| Rota | Quem | Efeito |
| --- | --- | --- |
| `POST /api/account/api-keys` `{ name, mailboxId }` | membro com `can_send` | cria e devolve a chave **uma vez** |
| `GET /api/account/api-keys` | o dono da chave | lista (nome, prefixo, caixa, último uso) |
| `DELETE /api/account/api-keys/:id` | o dono ou um admin | revoga |
| `GET /api/admin/api-keys` | admin | lista todas, com o dono e se está inativa |

Interface: seção "Chaves de API" em Configurações da conta e a visão de admin em Administração → Integrações. Texto em pt-BR, tokens do design system, sem estado de cor fora de `ok`/`warn`/`bad`.

## Endpoints de envio

Cabeçalho: `Authorization: Bearer nm_...`. As rotas ficam em `/api/v1`, montadas antes do `requireUser`, isentas de CSRF (como `/api/webhooks/`) e com autenticação própria.

### `POST /api/v1/emails`

```json
{
  "from": "Sistema <noreply@exemplo.com>",
  "to": ["ana@cliente.com"],
  "cc": [],
  "bcc": [],
  "reply_to": "suporte@exemplo.com",
  "subject": "Seu pedido",
  "html": "<p>Olá</p>",
  "text": "Olá"
}
```

- `from`: precisa ser um endereço da caixa da chave (a regra de `fromAddressFor`); outro endereço dá 400 `bad_from`.
- `to`, `cc`, `bcc`: até 100 endereços no total por mensagem, mesma validação de `cleanList`. `to` tem ao menos um.
- `html` ou `text` obrigatório. Teto de 1,5 MB, igual ao compositor.
- `reply_to` e cabeçalhos livres: apenas `reply_to` na v1.
- Sem `Idempotency-Key` o envio ainda funciona, mas a documentação recomenda sempre mandá-la.

Fluxo: autentica a chave, valida o vínculo, reivindica a `Idempotency-Key`, chama `saveDraft` e `sendDraft` como o usuário dono e responde.

Respostas:

| Situação | HTTP | Corpo |
| --- | --- | --- |
| Enviado ao provedor | 200 | `{ "id": 123, "status": "sent" }` |
| Falhou e vai tentar de novo | 202 | `{ "id": 123, "status": "failed", "will_retry": true, "retry_at": 1735000000000 }` |
| Falha definitiva | 502 | erro com `code: "send_failed"` e o motivo curto |
| Cota do provedor esgotada | 429 | `code: "quota_exceeded"`, com `Retry-After` |
| Repetição da mesma `Idempotency-Key` e do mesmo corpo | 200 | a resposta original, com `Idempotent-Replay: true` |
| Mesma `Idempotency-Key`, corpo diferente | 409 | `code: "idempotency_conflict"` |
| Mesma `Idempotency-Key` ainda em andamento | 409 | `code: "idempotency_in_progress"` |

### `GET /api/v1/emails/:id`

Devolve `{ id, status, to, subject, created_at, sent_at, error? }`, com `status` entre `scheduled`, `sending`, `sent`, `failed`, `delivered`, `bounced` e `complained` (os três últimos vêm dos webhooks dos provedores). Só enxerga mensagens enviadas pela própria chave; outra devolve 404.

### Erros

Mesmo formato do restante do servidor (`HttpError`: `code`, `message`, `details`). 401 `invalid_api_key` para chave ausente, desconhecida ou revogada, com a mesma resposta nos três casos. 403 `key_inactive` quando o dono foi desativado ou perdeu o vínculo com a caixa.

## Idempotência

A chave de idempotência vale 24 horas por chave de API. O `request_hash` é o SHA-256 do corpo normalizado. A reivindicação é um `INSERT ... ON CONFLICT DO NOTHING` seguido de leitura: quem perde a corrida recebe a resposta original ou `idempotency_in_progress`. Quando a mensagem é criada, o `message_id` é gravado na mesma linha. A limpeza das linhas com mais de 24 h entra em `services/retention.ts`.

Além disso, esta API herda a correção do envio duplicado (PR #1) e usa o Message-ID do ness.mail como `Idempotency-Key` no Resend.

## Limites e abuso

- **Falha de autenticação:** contador por IP (`clientIpKey`, janela de 15 min, teto de 30). Usa um incremento atômico (`INSERT ... ON CONFLICT DO UPDATE ... RETURNING`) e a rede /64 para IPv6 (`loginNetwork`), para não repetir a corrida e a brecha de IPv6 apontadas na análise.
- **Uso por chave:** 60 requisições por minuto e 1.000 destinatários por dia, valores iniciais; ao estourar, 429 com `Retry-After`. Contador no mesmo mecanismo.
- **Cota do provedor:** a existente, por destinatário e por dia UTC. Quando todos os provedores estouram, 429.
- Corpo máximo de 2 MB; JSON estrito (campos desconhecidos dão 400).

## Segurança

- Chave de 256 bits, só o hash no banco, comparação em tempo constante, exibição única.
- Sem cookie, sem sessão, sem CORS: `Access-Control-Allow-Origin` não é enviado e requisição com `Origin` é recusada.
- A origem é limitada à caixa da chave; a API não lê nem lista e-mail recebido.
- Revogar é imediato (a chave é conferida no banco a cada chamada).
- O valor da chave nunca vai para log, auditoria nem mensagem de erro.
- Risco que fica: quem tem a chave envia como aquela caixa até a revogação. Mitigação: cota por chave, auditoria do primeiro uso e do último uso visíveis na lista.

## Peso no banco (D1)

Cada mensagem enviada vira uma linha em `messages` e `message_bodies`, com o `.eml` arquivado quando cabe. Uma caixa de serviço com muito volume enche o D1 (5 GB no plano gratuito) e aparece na lista dos membros. Para a v1: documentar o efeito e a estimativa; para a v2, uma opção `retention_days` por caixa de serviço ou `save_copy: false`.

## Arquivos previstos

- `src/worker/db/migrations/0010_api_keys.sql`
- `src/worker/auth/api-key.ts` (autenticação por chave e contadores)
- `src/worker/services/api-keys.ts` (criar, listar, revogar, idempotência)
- `src/worker/routes/api-v1.ts` e o registro em `src/worker/app.ts`, antes do `requireUser` e do CSRF
- `src/worker/routes/account.ts` e `routes/admin.ts` (gestão das chaves)
- `src/shared/schemas.ts` (esquemas Zod estritos)
- `src/worker/services/retention.ts` (limpeza da idempotência)
- `src/web/pages/...` (telas de chaves) e `docs/api.md` (referência para quem integra)

## Testes

- Chave: criação mostra o valor uma vez; só o hash no banco; revogada, desconhecida e ausente dão a mesma resposta 401.
- Vínculo: dono desativado ou removido da caixa dá 403 `key_inactive`; `from` de outra caixa dá 400.
- Idempotência: repetição devolve o mesmo `id` e envia uma vez; corpo diferente dá 409; duas chamadas simultâneas enviam uma vez.
- Limites: falhas de autenticação, uso por chave e cota do provedor dão 429 com `Retry-After`.
- Envio: sucesso, falha com nova tentativa (202), falha definitiva (502) e os status vindos dos webhooks no `GET`.
- Regressão: as rotas da interface continuam exigindo sessão e CSRF; `/api/v1` não aceita cookie.

## Entrega em fatias

1. Banco, chaves e autenticação, com `POST /api/v1/emails` e idempotência (já usável por `curl`).
2. `GET /api/v1/emails/:id` e a limpeza.
3. Telas de gestão e `docs/api.md`.
4. Segunda versão, se houver demanda: chave por domínio, anexos, agendamento, lote.

Esforço estimado: grande para as fatias 1 e 2 (cerca de 15 a 20 arquivos entre código, testes e documentação), médio para a 3.

## Decisões em aberto

1. **Dono da chave.** Proposta: a chave morre se o dono sai da caixa ou é desativado. Alternativa: uma caixa de serviço sem dono humano, com a chave criada só por admin. A alternativa é mais prática para `noreply@`, mas abre uma exceção à regra "acesso só por vínculo".
2. **Anexos na v1.** Proposta: não. Se algum projeto que hoje usa o Resend manda anexo, isso sobe de prioridade.
3. **Cópia na caixa.** Proposta: toda mensagem enviada aparece em Enviados da caixa. Pode ser ruído e consumo de D1 em uso intenso.
4. **Teto de uso por chave.** Os 60 por minuto e 1.000 destinatários por dia são valores iniciais, sem medição.

## O que não foi verificado

Este spec vem da leitura do código. Não medi o consumo do D1 por mensagem, não conferi se o Brevo e o Mailjet aceitam chave de idempotência, e a ordem exata de montagem das rotas em `app.ts` deve ser reconferida na implementação.
