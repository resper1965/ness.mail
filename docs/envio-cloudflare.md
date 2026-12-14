# Enviar pela Cloudflare

O ness.mail recebe e-mail pelo Cloudflare Email Routing e precisa de um provedor para **enviar**. Com o plano Workers Paid você pode usar o próprio Cloudflare Email Sending e dispensar Resend, Brevo e Mailjet.

> [!IMPORTANT]
> Este documento descreve o que o ness.mail faz. Limites, preços e passos do painel da Cloudflare mudam: confira a [documentação do Email Service](https://developers.cloudflare.com/email-service/) antes de contar com eles.

## O que o ness.mail faz

O adaptador `src/worker/providers/cloudflare.ts` envia pela API da Cloudflare com o **mesmo token** que a instalação já guarda. Não há uma segunda credencial para colar. O Cloudflare gera o `Message-ID`, e as respostas se encadeiam pelo cabeçalho `References`.

## Requisitos

- Conta da Cloudflare no plano **Workers Paid**.
- O token da instalação com a permissão **Account → Email Sending → Edit** (opcional na lista de permissões da [instalação](../README.md#instalação)). Se o token foi criado sem ela, crie um novo em **Administração → Integrações → Conexão com a Cloudflare**.
- O domínio de envio cadastrado no Email Sending, no painel da Cloudflare (**Email Service → Email Sending**). A Cloudflare gerencia o SPF e o DKIM depois do cadastro. O ness.mail não tem API para criar esse cadastro.

## Como ativar

1. Em **Administração → Integrações**, escolha **Cloudflare**.
2. Confirme que o domínio de envio está cadastrado no painel da Cloudflare.
3. Ajuste a **Ordem de reserva** do provedor: o menor número é usado primeiro, e o próximo entra quando o primeiro falha ou atinge o limite.
4. Envie um e-mail de teste e acompanhe em **Administração → Fluxo de e-mail**.

## Limites a observar

- O plano gratuito de referência do Cloudflare Email Sending no ness.mail é de 3.000 e-mails por mês (veja [Limites dos planos gratuitos](../README.md#limites-dos-planos-gratuitos)). Confira o valor atual na Cloudflare.
- O ness.mail serve para conversas, não para envio em massa. Veja [Uso responsável](../README.md#uso-responsável).

## Usar o ness.mail como envio de outros sistemas

O ness.mail **não** tem hoje uma API para outros sistemas enviarem por ele. Para e-mail transacional de aplicativos, o caminho é cada aplicativo enviar direto pelo Cloudflare Email Sending, sem passar pelo ness.mail. Uma API de caixa de entrada com chaves por usuário está no [roteiro](../README.md#roteiro).
