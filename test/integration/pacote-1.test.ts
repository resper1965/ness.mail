import { beforeEach, describe, expect, it } from 'vitest';
import { env } from 'cloudflare:test';
import { useFakeApis } from '../helpers/fake';
import { Client, setupInstance } from '../helpers/client';
import { processQueue } from '../../src/worker/services/send';

describe('correções do pacote 1', () => {
  let fake: ReturnType<typeof useFakeApis>;
  let admin: Client;
  beforeEach(async () => {
    fake = useFakeApis();
    admin = new Client();
    await setupInstance(admin);
    await admin.post('/api/admin/providers', { type: 'resend', config: { apiKey: 're_test_key_123' } });
  });

  async function draft(subject: string) {
    const boxes = await admin.get('/api/mailboxes');
    return admin.post('/api/drafts', { mailboxId: boxes[0].id, from: 'admin@example.com', to: [{ name: '', address: 'x@dest.test' }], subject, html: '<p>Oi</p>' });
  }

  it('manda a chave de idempotência ao Resend', async () => {
    const d = await draft('Com chave');
    expect((await admin.post(`/api/drafts/${d.id}/send`, {})).status).toBe('sent');
    const out = fake.state.resend.emails[0] as { idempotencyKey: string | null };
    expect(out.idempotencyKey).toMatch(/@/);
  });

  it('não reenvia quando o registro depois do envio falha', async () => {
    const d = await draft('Registro falha');
    // Faz o registro pós-envio falhar: a tabela de contatos some depois que o provedor aceitou.
    await env.DB.exec('ALTER TABLE contacts RENAME TO contacts_off');
    try {
      expect((await admin.post(`/api/drafts/${d.id}/send`, {})).status).toBe('sent');
    } finally {
      await env.DB.exec('ALTER TABLE contacts_off RENAME TO contacts');
    }
    expect(fake.state.resend.emails).toHaveLength(1);
    await env.DB.prepare('UPDATE messages SET send_at = ? WHERE id = ?').bind(Date.now() - 1000, d.id).run();
    await processQueue(env);
    expect(fake.state.resend.emails).toHaveLength(1);
    const row = await env.DB.prepare('SELECT status FROM messages WHERE id = ?').bind(d.id).first<{ status: string }>();
    expect(row?.status).toBe('sent');
  });

  it('a recuperação não derruba um envio recém-iniciado de rascunho antigo', async () => {
    const d = await draft('Rascunho antigo');
    // Rascunho salvo há uma hora e enviado agora: o claim renova sent_at.
    await env.DB.prepare('UPDATE messages SET sent_at = ? WHERE id = ?').bind(Date.now() - 3_600_000, d.id).run();
    fake.state.resend.failNext = 1; // o envio falha: sent_at ainda deve ser o do início do envio, não o do rascunho
    expect((await admin.post(`/api/drafts/${d.id}/send`, {})).status).toBe('failed');
    const row = await env.DB.prepare('SELECT sent_at FROM messages WHERE id = ?').bind(d.id).first<{ sent_at: number }>();
    expect(Date.now() - row!.sent_at).toBeLessThan(60_000);
  });

  it('só o próprio proprietário troca o e-mail do proprietário', async () => {
    const boxes = await admin.get('/api/admin/mailboxes');
    const created = await admin.post('/api/admin/users', { name: 'Outro Admin', role: 'admin', newMailbox: { localPart: 'outro', domainId: boxes[0].domainId } });
    const owner = (await admin.get('/api/admin/users')).find((u: { role: string }) => u.role === 'owner');
    const other = new Client();
    await other.init();
    await other.post('/api/auth/login', { email: 'outro@example.com', password: created.password });
    await other.post('/api/account/password', { next: 'outro admin senha 1' });
    expect(await other.status('PATCH', `/api/admin/users/${owner.id}`, { email: 'tomado@example.com' })).toBe(403);
    expect(await admin.status('PATCH', `/api/admin/users/${owner.id}`, { name: 'Novo Nome' })).toBe(200);
  });
});
