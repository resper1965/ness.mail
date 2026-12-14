# Manutenção do fork

O ness.mail é um fork do [OpenInbox](https://github.com/sums001/OpenInbox), distribuído sob a licença MIT. Este documento explica como o repositório se relaciona com a origem e como trazer mudanças dela.

## Como o repositório foi montado

- O primeiro commit é a versão `d17801d` do OpenInbox ("fix: send credentials when fetching web app manifest (#31)"), sem o histórico anterior.
- Os commits seguintes aplicam o rebrand: tokens visuais da NESS, fontes, cantos retos, tema claro por padrão, tradução da interface e das mensagens do servidor para pt-BR, ajustes de datas e números, e atualização dos testes.

Para ver exatamente o que difere da origem: `git diff <commit-base>..main`, em que `<commit-base>` é o primeiro commit do repositório.

## Atualizar a sua instalação a partir deste repositório

Quem instalou pelo botão Deploy tem uma cópia deste repositório. Para atualizar, use **Actions → Sync upstream → Run workflow** na sua cópia. A ação copia os arquivos de `resper1965/ness.mail` por cima da cópia e mantém o `wrangler.jsonc` com os seus nomes e `database_id`. O Worker aplica sozinho as migrações de banco.

## Trazer mudanças do OpenInbox

A ação "Sync upstream" **não** busca o OpenInbox: ela busca este repositório. Para absorver uma versão nova do OpenInbox, faça o merge a mão:

```sh
git remote add openinbox https://github.com/sums001/OpenInbox.git
git fetch openinbox
git checkout -b atualiza-openinbox
git merge openinbox/main
```

Espere conflitos nos arquivos que o rebrand alterou. Quase todos os componentes de `src/web/` mudaram (textos e classes), assim como as mensagens de `src/worker/`. Uma regra prática:

1. Resolva o conflito mantendo a **estrutura** do OpenInbox e reaplicando a sua **identidade**: cores e fontes em `src/web/index.css`, ausência de `rounded-*`, textos em pt-BR.
2. Traduza todo texto novo que a versão trouxer. Procure strings em inglês em `src/web/` e em `src/worker/` (mensagens de erro, toasts, rótulos).
3. Rode `npm run lint && npm run typecheck && npm test && npm run test:e2e`. Os testes que conferem texto estão em pt-BR e vão apontar o que ficou em inglês.
4. Se a versão do OpenInbox mudar o banco, o Worker aplica as migrações novas sozinho, mas leia as notas da versão antes.

## Itens que não foram renomeados de propósito

Estes ficaram com o nome `openinbox` por serem identificadores internos. Mudá-los quebraria dados ou instalações existentes:

- O sal e o rótulo do HKDF que derivam a chave de criptografia (`src/worker/lib/crypto.ts`). Trocar o sal torna ilegíveis as credenciais já guardadas.
- O texto de verificação da chave (`keyCheck`).
- O valor `'openinbox'` do campo `catchAll`, que aparece na API entre o servidor e a interface.
- O nome padrão do Worker e do banco em `wrangler.jsonc` (`openinbox`). O formulário de deploy deixa trocar o nome do projeto. O endereço `workers.dev` segue o nome do Worker.
- O nome do bucket padrão do R2 (`openinbox-mail`), que o administrador pode trocar.
- O nome da regra de roteamento "OpenInbox catch-all", guardado na Cloudflare.

## Licença

A licença MIT exige manter o aviso de copyright e o texto da licença. O arquivo [LICENSE](../LICENSE) mantém o aviso original ("OpenInbox contributors") e acrescenta o da NESS.
