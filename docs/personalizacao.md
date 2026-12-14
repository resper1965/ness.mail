# Personalização

Este documento mostra onde mudar a identidade visual, o nome e o idioma do ness.mail. Tudo é feito no código: não existe uma tela de configuração de marca.

## Identidade atual

O ness.mail segue o design system da NESS (versão 3.5):

| Item | Valor |
| --- | --- |
| Cor de destaque | BlueDot `#00ADE8`, usada em preenchimento, foco e no ponto da marca |
| Texto sobre o destaque | `#04121C` (nunca branco: o contraste com `#00ADE8` é de 2,6:1) |
| Destaque como texto | `#006A8F` no tema claro, `#00ADE8` no escuro |
| Fundos (claro) | página `#FFFFFF`, cartão `#F8FAFC`, elevado `#EEF2F7` |
| Fundos (escuro) | página `#0E1116`, cartão `#16191F`, elevado `#1E232B` |
| Tipografia | Montserrat nos títulos, Inter no corpo, JetBrains Mono em código |
| Forma | Raio 0 em tudo, sem sombra e sem gradiente |
| Tema padrão | Claro. O escuro é uma opção do usuário (Configurações → Aparência) |

## Cores

As cores são variáveis CSS em `src/web/index.css`. O bloco `:root` define o tema claro e o bloco `.dark` define o escuro. Os componentes só usam essas variáveis, por isso trocar os valores recolore o aplicativo inteiro.

| Variável | Para que serve |
| --- | --- |
| `--bg`, `--surface`, `--surface-2`, `--surface-3` | Fundos, do mais baixo ao mais elevado |
| `--border`, `--border-strong` | Linhas de 1 px |
| `--text`, `--text-muted`, `--text-faint` | Texto principal, secundário e de apoio |
| `--primary`, `--primary-hover` | Preenchimento de botões e destaques |
| `--primary-fg` | Texto sobre o preenchimento primário |
| `--primary-soft`, `--primary-text` | Fundo e texto do item ativo e dos links |
| `--danger`, `--success`, `--warning` (e `-soft`) | Estados |
| `--ring` | Anel de foco |

Depois de mudar um valor, confira o contraste do texto pequeno (mínimo de 4,5:1) nos dois temas.

## Fontes

As fontes vêm dos pacotes `@fontsource-variable/montserrat`, `@fontsource-variable/inter` e `@fontsource-variable/jetbrains-mono`, importados no topo de `src/web/index.css`. Elas são servidas pelo próprio Worker, sem chamada a serviços externos. Para trocar uma fonte, instale o pacote novo, troque o `@import` e atualize `--font-sans`, `--font-head` e `--font-mono` no bloco `@theme inline`.

## Cantos retos

O raio é zerado no bloco `@theme inline` (`--radius-xs` a `--radius-3xl`), e as classes `rounded-*` foram removidas dos componentes. Só ficaram círculos nos pontos de estado, nos seletores de opção e nos botões de alternância. Para voltar a cantos arredondados, restaure os valores dessas variáveis e reaplique as classes que desejar.

## Nome do produto

O nome aparece em poucos lugares:

| Onde | Arquivo |
| --- | --- |
| Nome padrão da instância | `src/shared/constants.ts` (`APP_NAME`) e `src/worker/db/settings.ts` (`instanceName`) |
| Título da página e cor do tema | `index.html` |
| Nome instalável (PWA) | `src/web/public/manifest.webmanifest` |
| Marca no cabeçalho | `src/web/components/Logo.tsx` |
| Nome no app autenticador (2FA) | `src/worker/lib/totp.ts` |

O administrador também pode mudar o nome da instância em **Administração → Configurações**, sem alterar o código.

## Logotipo e ícones

O produto usa **apenas o logotipo oficial da NESS** (`ness.`, com o ponto em BlueDot), sem marca própria para o ness.mail. Os arquivos são os do design system, copiados como estão, e não devem ser redesenhados, recoloridos nem esticados.

| Arquivo | Uso |
| --- | --- |
| `src/web/public/ness-positivo.png` | Logotipo para fundo claro (tema claro) |
| `src/web/public/ness-negativo.png` | Logotipo para fundo escuro (tema escuro) |
| `src/web/components/Logo.tsx` | Mostra um dos dois conforme o tema (`dark:`) no cabeçalho e nas telas de entrada |
| `src/web/public/favicon.svg` | Favicon (o logotipo positivo centralizado sobre branco) |
| `src/web/public/icon-192.png`, `icon-512.png` | Ícones do PWA (o de 512 também é o ícone mascarável) |
| `src/web/public/apple-touch-icon.png` | Ícone do iOS (180 x 180) |
| `assets/logo/` | Cópia dos dois logotipos para documentação |

Os ícones são quadrados, com o logotipo positivo centralizado em fundo branco e sem cantos arredondados. Ao receber uma versão nova do logotipo, substitua os dois PNG de `src/web/public/` e gere de novo os ícones a partir do positivo.

O logotipo que aparece ao lado do e-mail nos aplicativos dos destinatários é outro assunto: é o logotipo **do remetente** (BIMI), configurado por domínio em **Administração → Domínios**.

## Idioma

A interface e as mensagens do servidor estão em português do Brasil, escritas direto no código. Não há camada de internacionalização. Detalhes que valem lembrar ao mexer nos textos:

- Datas e números usam `pt-BR` (`src/web/lib/format.ts`).
- Valores gravados no banco e na API (status, tipos, `code` de erro) continuam em inglês. A tela os traduz por mapas de rótulos, como `STATUS_LABEL` e `ROLE_LABEL`.
- Os operadores de busca (`from:`, `to:`, `subject:`, `has:attachment`, `is:unread`, `before:`) não são traduzidos.
- Os prefixos de assunto `Re:` e `Fwd:` seguem a convenção do e-mail.
