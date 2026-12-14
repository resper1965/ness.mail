// README screenshots (assets/screens) with realistic, fictitious pt-BR demo mail. Runs only with
// OI_SCREENSHOTS=1, after app.spec.ts has set up the instance (files run in name order, one worker).
import { expect, test, type Page } from '@playwright/test';

const APP = 'http://localhost:5174';
test.skip(process.env.OI_SCREENSHOTS !== '1', 'Set OI_SCREENSHOTS=1 to refresh the README screenshots.');

async function deliver(from: string, fromName: string, subject: string, body: string, opts: { html?: string; attach?: string; id?: string; extra?: string } = {}) {
  const id = opts.id ?? `${Math.random().toString(36).slice(2)}@${from.split('@')[1]}`;
  const head = [
    `From: ${fromName} <${from}>`,
    'To: Sam Owner <admin@example.com>',
    `Subject: ${subject}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${id}>`,
    `Authentication-Results: mx.cloudflare.net; dkim=pass header.d=${from.split('@')[1]}; dmarc=pass header.from=${from.split('@')[1]}; spf=pass smtp.mailfrom=${from}`,
    ...(opts.extra ? [opts.extra] : []),
    'MIME-Version: 1.0',
  ];
  let raw: string;
  if (opts.attach || opts.html) {
    raw = [
      ...head,
      'Content-Type: multipart/mixed; boundary="m"',
      '',
      '--m',
      `Content-Type: ${opts.html ? 'text/html' : 'text/plain'}; charset=utf-8`,
      '',
      opts.html ?? body,
      ...(opts.attach ? ['--m', `Content-Type: application/pdf; name="${opts.attach}"`, `Content-Disposition: attachment; filename="${opts.attach}"`, 'Content-Transfer-Encoding: base64', '', 'JVBERi0xLjQKJcfsj6IK'] : []),
      '--m--',
      '',
    ].join('\n');
  } else raw = [...head, 'Content-Type: text/plain; charset=utf-8', '', body, ''].join('\n');
  await fetch(`${APP}/cdn-cgi/handler/email?from=${encodeURIComponent(from)}&to=admin@example.com`, { method: 'POST', body: raw.replace(/\r?\n/g, '\r\n') });
}

async function login(page: Page) {
  await page.goto('/login');
  await page.locator('#email').fill('admin@example.com');
  await page.locator('#password').fill('correct horse battery staple');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByText('Tráfego de e-mail')).toBeVisible();
}

const shot = async (page: Page, name: string, wait = 1000) => {
  await page.waitForTimeout(wait);
  await page.screenshot({ path: `assets/screens/${name}.png` });
};
const theme = (page: Page, t: 'light' | 'dark') => page.evaluate((v) => localStorage.setItem('oi.theme', JSON.stringify(v)), t);

test('README screenshots', async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await deliver('nora@norte.test', 'Nora Prado', 'Renovação de contrato 2027', 'Oi, Sam,\n\nSegue a minuta de renovação. A principal mudança é o nível de suporte.\n\nPode revisar até sexta-feira?\n\nObrigada,\nNora', { attach: 'Renovacao-2027.pdf' });
  await deliver('github@notificacoes.test', 'GitHub', '[ness-mail] Versão v1.0.0 publicada', 'Uma nova versão está disponível: v1.0.0.');
  await deliver('alex@estudio.test', 'Alex Ribeiro', 'Notas da revisão de design', 'Gostei do novo layout da caixa de entrada. Dois ajustes pequenos no espaçamento do editor; detalhes dentro.');
  await deliver('cobranca@nuvem.test', 'Nuvem Cobrança', 'Fatura de outubro', 'Sua fatura de outubro está disponível. Total: R$ 0,00 (plano gratuito).');
  await deliver('ola@semanal.test', 'Dev Semanal', 'Bancos de dados na borda, Rust no navegador e mais', '', {
    html: '<table width="600" style="font-family:Arial"><tr><td style="padding:24px"><h1 style="color:#0077a3">Dev Semanal #42</h1><p>Bancos de dados na borda estão em alta. Veja o que mudou nesta semana e o que isso significa para os seus aplicativos.</p><h2>Rust no navegador</h2><p>O modelo de componentes do WebAssembly chega a mais ambientes.</p><p><a href="https://semanal.test">Ler online</a></p></td></tr></table>',
    extra: 'List-Unsubscribe: <https://semanal.test/cancelar>\nList-Unsubscribe-Post: List-Unsubscribe=One-Click',
  });
  await deliver('maya@acme.test', 'Maya Cardoso', 'Confraternização da equipe em dezembro', 'Olá, pessoal,\n\nEstamos planejando a confraternização para a segunda semana de dezembro. Votem no local até quarta-feira.\n\nMaya');

  await login(page);
  await theme(page, 'light');

  await page.goto('/mail/all/inbox');
  await page.waitForTimeout(800);
  await page.getByText('Renovação de contrato 2027').first().click();
  await shot(page, 'mail-light', 1200);

  await page.keyboard.press('Control+k');
  await shot(page, 'mail-command-palette', 600);
  await page.keyboard.press('Escape');

  await page.goto('/mail/all/inbox');
  await page.getByRole('button', { name: /Escrever/ }).click();
  await page.locator('.ProseMirror').first().click();
  await page.keyboard.type('Oi, Nora, revisei a minuta e concordo com o novo nível de suporte.');
  await shot(page, 'mail-composer', 600);

  await page.goto('/admin');
  await shot(page, 'admin-overview-light', 1500);
  for (const [path, name] of [['users', 'admin-users'], ['domains', 'admin-domains'], ['integrations', 'admin-integrations']]) {
    await page.goto(`/admin/${path}`);
    await shot(page, name);
  }

  await theme(page, 'dark');
  await page.goto('/mail/all/inbox');
  await page.waitForTimeout(800);
  await page.getByText('Bancos de dados na borda').first().click();
  await shot(page, 'mail-dark', 1200);
  await page.goto('/admin');
  await shot(page, 'admin-overview-dark', 1500);
  await page.goto('/admin/mailflow');
  await shot(page, 'admin-mail-flow-dark', 1500);
  await theme(page, 'light');
});
