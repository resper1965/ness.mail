<div align="center">

<img src="assets/logo/ness-positivo.png" alt="ness." height="36"><br>

# ness.mail

### E-mail empresarial gratuito e ilimitado, nos seus próprios domínios

Usuários, caixas, aliases e domínios ilimitados, hospedados na sua conta gratuita da Cloudflare.<br>
Sem cobrança por usuário, sem servidor para operar e sem fornecedor guardando o seu e-mail.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/resper1965/ness.mail)

[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-00ade8.svg)](LICENSE)
![Roda em Cloudflare Workers](https://img.shields.io/badge/roda%20em-Cloudflare%20Workers-f38020?logo=cloudflare&logoColor=white)
![Status: beta](https://img.shields.io/badge/status-beta-yellow.svg)

[Recursos](#recursos) · [Capturas de tela](#capturas-de-tela) · [Como funciona](#como-funciona) · [Instalação](#instalação) · [Documentação](#documentação) · [Desenvolvimento](#desenvolvimento)

</div>

> [!WARNING]
> **O ness.mail está em beta.** Pode ter falhas e precisa de testes extensos. Use primeiro um domínio de teste antes de depender dele para e-mails importantes. Veja [Estado do projeto](#estado-do-projeto).

O ness.mail é um fork do [OpenInbox](https://github.com/sums001/OpenInbox) (licença MIT) com a identidade visual da NESS e a interface em português do Brasil. O código-fonte original e os créditos estão em [Créditos e licença](#créditos-e-licença).

## Sumário

- [Por que o ness.mail](#por-que-o-nessmail)
- [Para quem é](#para-quem-é)
- [Recursos](#recursos)
- [Capturas de tela](#capturas-de-tela)
- [Como funciona](#como-funciona)
- [Instalação](#instalação)
- [Limites dos planos gratuitos](#limites-dos-planos-gratuitos)
- [Uso responsável](#uso-responsável)
- [Atualização](#atualização)
- [Solução de problemas](#solução-de-problemas)
- [Documentação](#documentação)
- [Roteiro](#roteiro)
- [Estado do projeto](#estado-do-projeto)
- [Desenvolvimento](#desenvolvimento)
- [Créditos e licença](#créditos-e-licença)

## Por que o ness.mail

E-mail empresarial costuma custar alguns dólares por usuário, todo mês. O ness.mail entrega o mesmo sem mensalidade: um Worker e um banco D1 da Cloudflare, instalados na **sua** conta com um clique. Os dados e os domínios são seus, e adicionar o décimo ou o centésimo usuário não custa nada.

| | E-mail hospedado típico | ness.mail |
| --- | --- | --- |
| **Preço** | Por usuário, por mês | Grátis no plano gratuito da Cloudflare |
| **Usuários e caixas** | Licenças pagas | Ilimitados |
| **Domínios e aliases** | Frequentemente limitados | Ilimitados |
| **Onde o e-mail fica** | Nos servidores do fornecedor | Na sua conta da Cloudflare |
| **Código-fonte** | Fechado | Aberto (MIT) |

## Para quem é

| Quem | O que o ness.mail oferece |
| --- | --- |
| **Desenvolvedores e criadores independentes** | `voce@seuproduto.com` para cada projeto, sem pagar por cada um |
| **Pequenas empresas e startups** | Caixas compartilhadas como `suporte@`, `comercial@` e `financeiro@` para uma equipe em crescimento, sem cobrança por usuário |
| **Freelancers, agências e consultorias** | E-mail de várias marcas ou domínios de clientes, administrado em um só lugar |
| **Projetos abertos, ONGs e comunidades** | Endereços por função e caixas compartilhadas com orçamento zero |
| **Famílias e domínios pessoais** | Uma caixa para cada pessoa em `seunome.com.br` |
| **Quem se preocupa com privacidade** | E-mail na sua própria conta, com código que você pode ler |

O ness.mail serve para conversas do dia a dia. Não é uma ferramenta de envio em massa nem de marketing (veja [Uso responsável](#uso-responsável)).

## Recursos

**E-mail**
- Recebe em qualquer domínio da sua conta da Cloudflare. O Email Routing é configurado por você na instalação.
- Envia por Resend, Brevo, Mailjet, Cloudflare Email Sending ou qualquer servidor SMTP. Quando um provedor atinge o limite gratuito, o envio passa para o próximo na ordem de reserva.
- Conversas, Todos os e-mails, busca (`from:`, `has:attachment`, `before:`), etiquetas, filtros, adiar, envio agendado e desfazer envio.
- Encaminhamento: o e-mail fica aqui e uma cópia segue para o Gmail ou outro endereço. Quem encaminha é a Cloudflare, então a cota de envio não é consumida.
- Paleta de comandos e atalhos de teclado, tema claro (padrão) e escuro, layout para celular.

**Equipes**
- Usuários ilimitados, com caixas pessoais e compartilhadas.
- Aliases, endereços do tipo `voce+etiqueta@` e catch-all.

**Administração**
- Painel com tráfego, uso dos planos gratuitos e registros de entrega e de auditoria.
- Verificação da saúde dos domínios com reparo em um clique. Os registros DNS (SPF, DKIM, DMARC) são escritos para você.
- Logotipo do remetente por domínio ([BIMI](https://bimigroup.org/)): você envia um SVG quadrado e o ness.mail o hospeda e cria o registro `default._bimi`.

**Segurança**
- O HTML dos e-mails é saneado e isolado, e as imagens remotas ficam bloqueadas até você permitir.
- E-mail que falha em SPF, DKIM ou DMARC vai para o Spam.
- Logotipos de remetentes (BIMI), opcionais, ao lado de e-mails que passam no DMARC. O servidor os busca, para que o remetente não saiba quando você lê.
- Verificação em duas etapas, opcional. As credenciais guardadas são criptografadas.

**Idioma e identidade**
- Interface e mensagens do servidor em português do Brasil. Datas em dd/mm/aaaa, hora em 24 h e números com vírgula decimal.
- Identidade visual da NESS (design system 3.5): azul `#00ADE8`, cantos retos, Montserrat nos títulos e Inter no corpo. Veja [Personalização](docs/personalizacao.md).

## Capturas de tela

<sub>Clique em uma imagem para abri-la em tamanho original.</sub>

**E-mail**

<table>
  <tr>
    <td width="25%" align="center"><a href="assets/screens/mail-light.png"><img src="assets/screens/mail-light.png" alt="Caixa de entrada, tema claro"></a><br><sub>Caixa de entrada, claro</sub></td>
    <td width="25%" align="center"><a href="assets/screens/mail-dark.png"><img src="assets/screens/mail-dark.png" alt="Caixa de entrada, tema escuro"></a><br><sub>Caixa de entrada, escuro</sub></td>
    <td width="25%" align="center"><a href="assets/screens/mail-composer.png"><img src="assets/screens/mail-composer.png" alt="Editor de mensagem"></a><br><sub>Editor de mensagem</sub></td>
    <td width="25%" align="center"><a href="assets/screens/mail-command-palette.png"><img src="assets/screens/mail-command-palette.png" alt="Paleta de comandos"></a><br><sub>Paleta de comandos</sub></td>
  </tr>
</table>

**Administração**

<table>
  <tr>
    <td width="33%" align="center"><a href="assets/screens/admin-overview-light.png"><img src="assets/screens/admin-overview-light.png" alt="Visão geral, tema claro"></a><br><sub>Visão geral, claro</sub></td>
    <td width="33%" align="center"><a href="assets/screens/admin-overview-dark.png"><img src="assets/screens/admin-overview-dark.png" alt="Visão geral, tema escuro"></a><br><sub>Visão geral, escuro</sub></td>
    <td width="33%" align="center"><a href="assets/screens/admin-mail-flow-dark.png"><img src="assets/screens/admin-mail-flow-dark.png" alt="Fluxo de e-mail"></a><br><sub>Fluxo de e-mail</sub></td>
  </tr>
  <tr>
    <td width="33%" align="center"><a href="assets/screens/admin-users.png"><img src="assets/screens/admin-users.png" alt="Usuários"></a><br><sub>Usuários</sub></td>
    <td width="33%" align="center"><a href="assets/screens/admin-domains.png"><img src="assets/screens/admin-domains.png" alt="Domínios"></a><br><sub>Domínios</sub></td>
    <td width="33%" align="center"><a href="assets/screens/admin-integrations.png"><img src="assets/screens/admin-integrations.png" alt="Integrações"></a><br><sub>Integrações</sub></td>
  </tr>
</table>

## Como funciona

Tudo roda dentro da sua própria conta da Cloudflare. Não existe um servidor do ness.mail no meio do caminho.

| Parte | O que faz |
| --- | --- |
| **Cloudflare Email Routing** | Recebe o e-mail dos seus domínios e entrega ao Worker |
| **Um Worker** | Executa o aplicativo web, a API, o tratamento do e-mail recebido e as tarefas agendadas |
| **Um banco D1** | Guarda caixas, mensagens, usuários e configurações |
| **Um provedor de envio** | Entrega o e-mail enviado (Resend, Brevo, Mailjet, Cloudflare ou SMTP), com reserva entre eles |
| **R2 (opcional)** | Guarda anexos grandes |

A interface é React com Tailwind, e o servidor é Hono sobre Workers. O código do servidor está em `src/worker/` e o do aplicativo web em `src/web/`.

## Instalação

### Requisitos

- Uma conta gratuita da Cloudflare, com um domínio usando os nameservers da Cloudflare.
- Uma conta no GitHub.
- Para **enviar**, uma conta em um provedor de envio. Receber funciona sem ela. Para enviar pela própria Cloudflare, a conta precisa do plano Workers Paid. Veja [Enviar pela Cloudflare](docs/envio-cloudflare.md).

### Passos

**1. Clique em Deploy to Cloudflare** e depois em **Deploy**. O formulário não pede mais nada. Mantenha os nomes padrão ou troque o nome do projeto.

**2. Abra o endereço `workers.dev` do Worker.** A página de configuração pede um token de API da Cloudflare, que o ness.mail usa para configurar o Email Routing e o DNS. Clique em **Create token**: a Cloudflare abre com todas as permissões já marcadas. Basta clicar em **Continue to summary → Create Token** e colar o token de volta. Ele é guardado criptografado.

> [!TIP]
> Se o Worker não mostrar um endereço `workers.dev`, ative-o em **Settings → Domains & Routes** do Worker.

> [!IMPORTANT]
> Ao conectar o token, o sistema cria a sua **chave de recuperação** e a mostra **uma única vez**. Guarde-a em um gerenciador de senhas. Você a cola para concluir a configuração, e ela é o único caminho de volta à conta proprietária se você perder a senha.

**3. Siga a página de configuração.** Ela confere as permissões do token, cria a conta de administrador e conecta o seu domínio.

**4. Conecte um provedor de envio** em **Administração → Integrações**.

#### Passo a passo

<sub>Cada imagem mostra uma etapa de uma instalação real. As etapas 1 a 5 usam o painel da Cloudflare, em inglês.</sub>

<table>
  <tr>
    <td width="25%" align="center"><a href="assets/deployment/deploy-1-button.png"><img src="assets/deployment/deploy-1-button.png" alt="Clique em Deploy to Cloudflare"></a><br><sub><b>1.</b> Clique em Deploy to Cloudflare</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/deploy-2-form.png"><img src="assets/deployment/deploy-2-form.png" alt="Formulário de deploy"></a><br><sub><b>2.</b> Mantenha os padrões e clique em Deploy</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/deploy-3-token-permissions.png"><img src="assets/deployment/deploy-3-token-permissions.png" alt="Permissões do token, já marcadas"></a><br><sub><b>3.</b> Create token: Review token</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/deploy-4-token-review.png"><img src="assets/deployment/deploy-4-token-review.png" alt="Revisar e criar o token"></a><br><sub><b>4.</b> Create token</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center"><a href="assets/deployment/deploy-5-token-created.png"><img src="assets/deployment/deploy-5-token-created.png" alt="Copiar o token de API"></a><br><sub><b>5.</b> Copie o token de API</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/setup-1-connect.png"><img src="assets/deployment/setup-1-connect.png" alt="Verificações da configuração concluídas"></a><br><sub><b>6.</b> Cole o token; as verificações passam</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/setup-2-account.png"><img src="assets/deployment/setup-2-account.png" alt="Criar a conta de administrador"></a><br><sub><b>7.</b> Crie o e-mail de administrador</sub></td>
    <td width="25%" align="center"><a href="assets/deployment/setup-3-done.png"><img src="assets/deployment/setup-3-done.png" alt="Configuração concluída"></a><br><sub><b>8.</b> Pronto: o e-mail chega</sub></td>
  </tr>
</table>

<details>
<summary>Permissões do token (já marcadas pelo <a href="https://dash.cloudflare.com/?to=/:account/api-tokens&amp;permissionGroupKeys=%5B%7B%22key%22%3A%22c8fed203ed3043cba015a93ad1616f1f%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%224755a26eedb94da69e1066d98aa820be%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%223030687196b94b638145a3953da2b699%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%2279b3ec0d10ce4148a8f8bdc0cc5f97f2%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%2228f4b596e7d643029c524985477ae49a%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%229c88f9c5bce24ce7af9a958ba9c504db%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22e086da7e2179491d91ee5f35b3ca210a%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22e4589eb09e63436686cd64252a3aebeb%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%225df633d6b41c42bcaf5b4a62b9d14b64%22%2C%22type%22%3A%22edit%22%7D%2C%7B%22key%22%3A%22b89a480218d04ceb98b4fe57ca29dc1f%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22c1fde68c7bcc44588cbb6ddbc16d6480%22%2C%22type%22%3A%22read%22%7D%2C%7B%22key%22%3A%22bf7481a1826f439697cb59a20b22293e%22%2C%22type%22%3A%22edit%22%7D%5D&amp;name=ness.mail">link do token</a>)</summary>

| Escopo | Permissão | Acesso | |
| --- | --- | --- | --- |
| Zone | Zone | Read | obrigatória |
| Zone | DNS | Edit | obrigatória |
| Zone | Zone Settings | Edit | obrigatória: ativar o Email Routing |
| Zone | Email Routing Rules | Edit | obrigatória |
| Account | Workers Scripts | Edit | obrigatória |
| Account | Account Settings | Read | recomendada |
| Zone | Workers Routes | Edit | opcional: aplicativo em `mail.seudominio` |
| Zone | Analytics | Read | opcional: registro de entrega |
| Account | Email Routing Addresses | Edit | opcional: encaminhamento |
| Account | Email Sending | Edit | opcional: enviar pela Cloudflare |
| Account | Account Analytics | Read | opcional: uso no painel |
| Account | Workers R2 Storage | Edit | opcional: bucket de anexos |

</details>

## Limites dos planos gratuitos

Os valores abaixo são uma referência e mudam. Confira sempre a documentação atual da Cloudflare e do seu provedor.

| O quê | Limite gratuito |
| --- | --- |
| Requisições ao Worker | 100.000 por dia, por conta |
| Armazenamento do D1 | 500 MB, cerca de 50.000 a 100.000 mensagens |
| Tamanho de mensagem recebida | 25 MB |
| Envio | Resend 100/dia, Brevo 300/dia, Mailjet 200/dia; Cloudflare 3.000/mês no Workers Paid |

Por padrão o e-mail é guardado só como texto, e os anexos ficam apenas nas mensagens com menos de 950 KB. Para guardar todos os anexos, ative o armazenamento R2 em **Administração → Integrações → Anexos**. O R2 tem 10 GB gratuitos, mas a Cloudflare exige antes uma forma de pagamento na conta.

## Uso responsável

> [!CAUTION]
> O ness.mail serve para conversas reais com pessoas que esperam receber notícias suas. **Não** é uma ferramenta de prospecção a frio, de marketing em massa, de listas compradas nem de automação de spam, e não pode ser usado assim.

- **Banimento por provedor.** Resend, Brevo, Mailjet e outros têm políticas rígidas contra spam. Muitas devoluções ou reclamações, e-mail não solicitado ou o uso de várias contas gratuitas para driblar limites podem levar à **suspensão ou ao banimento definitivo** da sua conta de envio. Isso também prejudica a reputação do domínio, e até o seu e-mail normal pode cair no spam.
- **Os termos da Cloudflare também valem.** Abusar do Email Routing ou dos Workers pode restringir recursos ou a conta inteira.
- **Fique dentro dos planos gratuitos.** Se precisa de mais volume, contrate um plano pago no provedor em vez de esticar contas gratuitas.
- **Cumpra as leis antispam**, como a LGPD, o GDPR, o CAN-SPAM e o CASL. Envie só a quem concordou em receber e respeite os pedidos de descadastro.

Você responde pelo e-mail que envia. Os mantenedores não têm responsabilidade por contas suspensas, domínios bloqueados ou mau uso.

## Atualização

As atualizações são manuais: a sua instância só muda quando você decide. Quando a visão geral da administração indicar uma versão nova, leia as notas da versão e, na sua cópia do repositório no GitHub, execute **Actions → Sync upstream → Run workflow**. A Cloudflare republica sozinha, e o Worker aplica as migrações de banco que forem necessárias.

> [!NOTE]
> Não clique no botão Deploy de novo para atualizar. Ele cria uma segunda instância, separada.

A ação "Sync upstream" copia os arquivos deste repositório (`resper1965/ness.mail`) por cima da sua cópia, mantendo os nomes e o `database_id` do seu `wrangler.jsonc`. Sem informar uma versão, ela usa o release mais recente do repositório e, se não houver release, a branch `main`. Para quem mantém o próprio fork, veja [Manutenção do fork](docs/manutencao.md).

## Solução de problemas

| Problema | O que fazer |
| --- | --- |
| E-mail não chega ou não sai | Comece por **Administração → Domínios → Verificar agora** e **Administração → Fluxo de e-mail** |
| Não aparece logotipo ao lado do meu e-mail | Os apps mostram o logotipo [BIMI](https://bimigroup.org/) só quando a política DMARC do domínio é `p=quarantine` ou `p=reject`; **Administração → Domínios → Logotipo do remetente** mostra o que falta. Gmail e Apple Mail também exigem um certificado de marca (VMC ou CMC). Sem ele, o Gmail pode mostrar a foto de uma Conta Google criada com esse endereço |
| Um endereço de encaminhamento fica **Pendente** | O dono do endereço precisa clicar no link do e-mail de verificação da Cloudflare. Se adicionar o endereço falhar, o token de API precisa de **Account → Email Routing Addresses → Edit** |
| Fiquei sem acesso à conta proprietária | Na página de entrada, escolha **Proprietário sem acesso?** e informe o e-mail do proprietário e a chave de recuperação |
| "A repository with that name already exists" no formulário de deploy | Uma instalação anterior já criou esse repositório. Troque o **Project name** ou [atualize](#atualização) a instância existente |

## Documentação

| Documento | Conteúdo |
| --- | --- |
| [Personalização](docs/personalizacao.md) | Cores, fontes, logotipo, ícones, nome do produto e idioma |
| [Enviar pela Cloudflare](docs/envio-cloudflare.md) | Cloudflare Email Sending como provedor de envio, no lugar do Resend |
| [Manutenção do fork](docs/manutencao.md) | Como este repositório se relaciona com o OpenInbox e como trazer mudanças dele |

## Roteiro

O que segue está planejado ou em andamento e **ainda não existe**:

- [ ] **API de caixa de entrada:** uma API REST com chaves por usuário para listar, ler, buscar e enviar e-mail, para que aplicativos, scripts e automações usem as suas caixas. Hoje o ness.mail não tem API de envio para outros sistemas.
- [ ] **Escrita de e-mail com IA** pelo [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/): rascunhos de resposta, reescrita, mudança de tom e resumo de conversas longas.
- [ ] **Webhooks** para e-mail recebido.

## Estado do projeto

O ness.mail é jovem e está em desenvolvimento ativo. **Pode ter falhas e precisa de testes extensos** com domínios, provedores, clientes de e-mail e contas da Cloudflare diferentes antes de você confiar nele para e-mail importante.

- Teste primeiro em um domínio reserva.
- Guarde bem a chave de recuperação.
- [Abra uma issue](https://github.com/resper1965/ness.mail/issues) quando algo quebrar.

A tradução para português foi feita sobre a versão `d17801d` do OpenInbox. Mensagens novas que o projeto de origem acrescentar ficarão em inglês até serem traduzidas.

## Desenvolvimento

Contribuições de qualquer tamanho são bem-vindas: testes no seu domínio, relatos de falhas, correções de documentação, ajustes de interface, novos provedores de envio (cada um é um adaptador em [src/worker/providers/](src/worker/providers/)) e itens do [roteiro](#roteiro).

1. Abra uma issue para relatar uma falha ou discutir uma mudança maior antes de começar.
2. Faça um fork e prepare o ambiente abaixo.
3. Antes de abrir um pull request, rode `npm run lint && npm run typecheck && npm test && npm run test:e2e`.

### Ambiente local

Requisitos: Node 22.18 ou superior.

```sh
npm ci
# crie o .dev.vars com as linhas abaixo
npm run db:migrate:local
npm run dev:mock                 # terminal 1: APIs simuladas da Cloudflare e dos provedores em :8790
npm run dev                      # terminal 2: aplicativo em http://localhost:5173
```

Arquivo `.dev.vars` local (nunca coloque credenciais reais nele):

```sh
ENCRYPTION_KEY=qualquer-texto-longo-e-aleatorio-para-uso-local
CF_API_TOKEN=dev-token
CF_API_BASE=http://127.0.0.1:8790/cf
RESEND_API_BASE=http://127.0.0.1:8790/resend
BREVO_API_BASE=http://127.0.0.1:8790/brevo
MAILJET_API_BASE=http://127.0.0.1:8790/mailjet
GITHUB_API_BASE=http://127.0.0.1:8790/github
WORKER_NAME=openinbox
```

### Testes

| Comando | O que roda |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript (worker, web, node e testes) |
| `npm test` | Testes unitários e de integração (Vitest) |
| `npm run test:e2e` | Testes ponta a ponta (Playwright) com Cloudflare e provedores simulados |

As capturas de tela do README são regeneradas com `OI_SCREENSHOTS=1 npm run test:e2e`.

### Segurança

Relate problemas de segurança em particular, pelo GitHub em **Security → Report a vulnerability**, e não em uma issue pública.

## Créditos e licença

O ness.mail é baseado no [OpenInbox](https://github.com/sums001/OpenInbox), de OpenInbox contributors, distribuído sob a licença MIT. Este fork mantém o aviso de copyright original e acrescenta o da NESS. Veja [LICENSE](LICENSE).

[MIT](LICENSE)
