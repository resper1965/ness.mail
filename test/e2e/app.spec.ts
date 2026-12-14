// The whole product, in order: setup and claim, dashboard, sending provider, users, receiving,
// reading, replying with correct threading headers, search, and member isolation.
// With OI_SCREENSHOTS=1 it also refreshes the setup screenshots in assets/deployment.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

const MOCK = 'http://127.0.0.1:8790';
const APP = 'http://localhost:5174';
const PASSWORD = 'correct horse battery staple';
const shots = process.env.OI_SCREENSHOTS === '1';

function encryptionKey(): string {
  try {
    const vars = readFileSync('.dev.vars', 'utf8').match(/^ENCRYPTION_KEY=(.+)$/m);
    if (vars) return vars[1].trim();
  } catch {
    // no .dev.vars (CI): vite.config.ts provides the e2e key
  }
  return 'e2e-encryption-key-0123456789abcdef0123456789';
}

async function shot(page: Page, name: string) {
  if (!shots) return;
  await page.waitForTimeout(500);
  await page.screenshot({ path: `assets/deployment/${name}.png` });
}

async function deliver(raw: string, from: string, to: string) {
  const res = await fetch(`${APP}/cdn-cgi/handler/email?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, {
    method: 'POST',
    body: raw.replace(/\r?\n/g, '\r\n'),
  });
  return res.status;
}

function mail(o: { from: string; to: string; subject: string; body: string; id: string; extra?: string }) {
  return [
    `From: ${o.from}`,
    `To: ${o.to}`,
    `Subject: ${o.subject}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${o.id}>`,
    'Authentication-Results: mx.cloudflare.net; dkim=pass header.d=acme.test; dmarc=pass header.from=acme.test; spf=pass smtp.mailfrom=maya@acme.test',
    ...(o.extra ? [o.extra] : []),
    'Content-Type: text/plain; charset=utf-8',
    '',
    o.body,
    '',
  ].join('\n');
}

test.beforeAll(async () => {
  await fetch(`${MOCK}/__mock/reset`);
});

test('setup, send, receive, reply, search and isolate members', async ({ page, browser }) => {
  // 1. Setup: checks, admin email, domain automation.
  await page.goto('/');
  await expect(page.getByText('Bem-vindo ao ness.mail')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Continuar' })).toBeEnabled({ timeout: 30_000 });
  await shot(page, 'setup-1-connect');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByText('example.com ainda não recebe e-mail')).toBeVisible();
  await page.locator('#name').fill('Sam Owner');
  await page.locator('#password').fill(PASSWORD);
  await page.locator('#confirm').fill(PASSWORD);
  await page.locator('#key').fill('wrong key');
  await shot(page, 'setup-2-account');
  await page.getByRole('button', { name: 'Criar e configurar' }).click();
  await expect(page.getByText('não é a ENCRYPTION_KEY')).toBeVisible();
  await page.locator('#key').fill(encryptionKey());
  await page.getByRole('button', { name: 'Criar e configurar' }).click();
  await expect(page.getByText('Tudo pronto')).toBeVisible({ timeout: 30_000 });
  await shot(page, 'setup-3-done');
  await page.getByRole('button', { name: 'Abrir o painel' }).click();
  await expect(page.getByText('Tráfego de e-mail')).toBeVisible();
  await expect(page.getByText('Seu domínio já recebe e-mails.')).toBeVisible();

  // 2. Connect Resend: domain registered, DNS written, verified.
  await page.goto('/admin/integrations');
  await page.getByRole('button', { name: /Resend/ }).first().click();
  await page.locator('#apiKey').fill('re_e2e_key');
  await page.getByRole('button', { name: 'Conectar', exact: true }).click();
  await expect(page.getByText('Resend conectado')).toBeVisible();
  await expect(page.getByText('Verificado', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Concluir' }).click();
  await expect(page.getByText('Verificado para envio')).toBeVisible();

  // The sender logo dialog fixes what keeps mail apps from showing a logo: here the p=none DMARC
  // policy setup added.
  await page.goto('/admin/domains');
  await page.getByRole('button', { name: 'Adicionar logotipo' }).click();
  await expect(page.getByText('DMARC não está aplicado')).toBeVisible();
  await page.getByRole('button', { name: 'Corrigir' }).click();
  await expect(page.getByText('_dmarc.example.com passa a ser')).toContainText('v=DMARC1; p=quarantine');
  await page.getByRole('button', { name: 'Aplicar DMARC' }).click();
  await expect(page.getByText('DMARC está aplicado')).toBeVisible();
  // A logo can also come from an address; the server checks it first.
  await page.getByRole('textbox', { name: 'Endereço do logotipo' }).fill('http://example.com/logo.svg');
  await page.getByRole('button', { name: 'Carregar' }).click();
  await expect(page.getByText('Use um endereço https://.')).toBeVisible();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancelar' }).click();

  // 3. Add a member with their own inbox. The dialog loads the domains itself: while they are on
  // the way it must not submit without one.
  await page.route('**/api/admin/domains', async (route) => {
    await new Promise((r) => setTimeout(r, 1000));
    await route.continue();
  });
  await page.goto('/admin/users');
  await page.getByRole('button', { name: 'Adicionar usuário' }).click();
  await page.locator('#name').fill('Bob Member');
  await page.locator('#local').fill('bob');
  await page.getByRole('dialog').getByRole('button', { name: 'Adicionar usuário', exact: true }).click();
  await expect(page.getByText('Compartilhe estes dados de acesso')).toBeVisible();
  await page.unroute('**/api/admin/domains');
  const bobPassword = (await page.getByRole('dialog').locator('.font-mono').textContent())!.trim();
  await page.getByRole('button', { name: 'Concluir' }).click();
  await expect(page.getByText('bob@example.com').first()).toBeVisible();

  // A designed signature (#11): a table, a logo and a class styled from a <style> block.
  await page.goto('/settings/signature');
  await page.locator('textarea').first().fill(
    '<style>.role { color: #667788; font-style: italic }</style><table cellpadding="0" cellspacing="0"><tr><td bgcolor="#f5f7fa" style="padding:8px"><img src="https://cdn.example.com/logo.png" width="48" height="48" alt="Acme logo" style="display:block"></td><td style="padding-left:12px"><b>Sam Owner</b><br><span class="role">Founder</span></td></tr></table>',
  );
  await expect(page.getByText('Pré-visualização').locator('xpath=following-sibling::div').getByText('Founder')).toBeVisible();
  await page.getByRole('button', { name: 'Salvar', exact: true }).click();
  await expect(page.getByText('Salvo', { exact: true })).toBeVisible();

  // 4. Receive mail, read it, reply.
  expect(await deliver(mail({ from: 'Maya Chen <maya@acme.test>', to: 'admin@example.com', subject: 'Q4 planning agenda', body: 'Can we meet Thursday about the budget?', id: 'q4-1@acme.test' }), 'maya@acme.test', 'admin@example.com')).toBe(200);
  expect(await deliver(mail({ from: 'Maya Chen <maya@acme.test>', to: 'bob@example.com', subject: 'For Bob only', body: 'Private note for Bob.', id: 'bob-1@acme.test' }), 'maya@acme.test', 'bob@example.com')).toBe(200);
  expect(await deliver(mail({ from: 'x@acme.test', to: 'nobody@example.com', subject: 'x', body: 'x', id: 'x@acme.test' }), 'x@acme.test', 'nobody@example.com')).toBe(400);

  await page.goto('/mail/all/inbox');
  await expect(page.getByText('Q4 planning agenda')).toBeVisible();
  await expect(page.getByText('For Bob only')).toHaveCount(0);
  await page.getByText('Q4 planning agenda').click();
  await expect(page.getByText('Can we meet Thursday about the budget?')).toBeVisible();
  await page.getByRole('button', { name: 'Responder', exact: true }).last().click();
  await expect(page.locator('.ProseMirror table img[alt="Acme logo"]')).toBeVisible();
  await page.locator('.ProseMirror p').first().click();
  await page.keyboard.type('Thursday works. See you then!');
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  // Undo window, then it goes out.
  await expect(page.getByText('E-mail enviado')).toBeVisible({ timeout: 20_000 });
  const state = await (await fetch(`${MOCK}/__mock/state`)).json();
  const sent = state.resend.emails.at(-1);
  expect(sent.to).toEqual(['Maya Chen <maya@acme.test>']);
  expect(sent.subject).toBe('Re: Q4 planning agenda');
  expect(sent.headers['In-Reply-To']).toBe('<q4-1@acme.test>');
  expect(sent.headers.References.split(' ').at(-1)).toBe(sent.headers['Message-ID']);
  expect(sent.html).toMatch(/<table[^>]*>.*<td bgcolor="#f5f7fa"[^>]*><img src="https:\/\/cdn\.example\.com\/logo\.png"/s);
  expect(sent.html).toMatch(/<span style="color: rgb\(102, 119, 136\); font-style: italic;?">Founder<\/span>/);
  expect(sent.html.indexOf('Thursday works')).toBeLessThan(sent.html.indexOf('data-oi-signature'));
  expect(sent.html.indexOf('data-oi-signature')).toBeLessThan(sent.html.indexOf('<blockquote'));

  // 5. The recipient replies (SES replaced our Message-ID; References still carries it).
  await deliver(
    mail({
      from: 'Maya Chen <maya@acme.test>',
      to: 'admin@example.com',
      subject: 'Re: Q4 planning agenda',
      body: 'Great, booked the room.',
      id: 'q4-2@acme.test',
      extra: `In-Reply-To: <ses-xyz@amazonses.com>\nReferences: <q4-1@acme.test> ${sent.headers['Message-ID']}`,
    }),
    'maya@acme.test',
    'admin@example.com',
  );
  await page.goto('/mail/all/inbox');
  await expect(page.locator('li').filter({ hasText: 'Q4 planning agenda' })).toHaveCount(1);
  await expect(page.locator('li').filter({ hasText: 'Q4 planning agenda' }).getByText('3', { exact: true })).toBeVisible();

  // 6. Search.
  await page.getByPlaceholder('Buscar e-mails').fill('booked');
  await page.getByPlaceholder('Buscar e-mails').press('Enter');
  await expect(page.getByText('Resultados para “booked”')).toBeVisible();
  await expect(page.locator('li').filter({ hasText: 'Q4 planning agenda' })).toHaveCount(1);
  await page.goto('/mail/all/inbox');
  await page.goto('/admin');
  await expect(page.getByText('Tráfego de e-mail')).toBeVisible();

  // 7. Bob signs in: forced password change, only his inbox, no admin.
  const bobCtx = await browser.newContext();
  const bob = await bobCtx.newPage();
  await bob.goto(`${APP}/login`);
  await bob.locator('#email').fill('bob@example.com');
  await bob.locator('#password').fill(bobPassword);
  await bob.getByRole('button', { name: 'Entrar' }).click();
  await expect(bob.getByText('Escolha sua senha')).toBeVisible();
  await bob.locator('#next').fill('bobs own new password');
  await bob.locator('#confirm').fill('bobs own new password');
  await bob.getByRole('button', { name: 'Salvar senha' }).click();
  await expect(bob.getByText('For Bob only')).toBeVisible();
  await expect(bob.getByText('Q4 planning agenda')).toHaveCount(0);
  await expect(bob.getByRole('link', { name: 'Administração' })).toHaveCount(0);
  const adminApi = await bob.request.get(`${APP}/api/admin/overview`);
  expect(adminApi.status()).toBe(403);
  await bobCtx.close();

  // 8. Select all conversations: more than one page, archived in batches on the server.
  for (let i = 0; i < 55; i++) {
    expect(await deliver(mail({ from: 'News <news@acme.test>', to: 'admin@example.com', subject: `Weekly digest ${i}`, body: 'This week.', id: `digest-${i}@acme.test` }), 'news@acme.test', 'admin@example.com')).toBe(200);
  }
  await page.goto('/mail/all/inbox');
  await expect(page.getByText('Weekly digest 54')).toBeVisible();
  await page.getByRole('checkbox', { name: 'Selecionar tudo' }).click();
  await expect(page.getByText('Todas as 50 conversas carregadas estão selecionadas.')).toBeVisible();
  await page.getByRole('button', { name: /Selecionar todas as \d+ conversas em Caixa de entrada/ }).click();
  await expect(page.getByText(/Todas as \d+ conversas em Caixa de entrada estão selecionadas\./)).toBeVisible();
  await page.getByRole('button', { name: 'Arquivar', exact: true }).click();
  await expect(page.getByText(/Arquivado · \d+ conversas/)).toBeVisible();
  await expect(page.getByText('Caixa de entrada vazia')).toBeVisible();
});
