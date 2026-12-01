/*
  /api/lead — saytdagi arizani Telegram va/yoki Bitrix24 ga yuboradi.
  Vercel’da ishlaydi (Node 18+). Kalitlar kodda emas, Vercel → Settings → Environment Variables’da saqlanadi:

    TG_BOT_TOKEN        Telegram bot tokeni (@BotFather’dan)
    TG_CHAT_ID          arizalar tushadigan chat yoki guruh ID si (bir nechta bo‘lsa vergul bilan)
    BITRIX_WEBHOOK_URL  Bitrix24 kiruvchi vebhuk, masalan https://kompaniya.bitrix24.ru/rest/1/abc123xyz/
                        (vebhukka faqat "CRM" huquqi berilsin)

  Kamida bittasi sozlangan bo‘lishi kerak.
*/

const LIMITS = { name: 80, phone: 20, business: 120, tariff: 40, page: 300, referrer: 300 };
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];

const clean = (v, n = 200) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, n);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'method_not_allowed' });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (_) { body = {}; } }
  body = body || {};

  // spam bot (yashirin maydonni to‘ldirgan) — jim qabul qilamiz
  if (body.company) return res.status(200).json({ ok: true });

  const lead = {};
  for (const [k, n] of Object.entries(LIMITS)) lead[k] = clean(body[k], n);
  for (const k of UTM_KEYS) lead[k] = clean(body[k], 120);

  const digits = lead.phone.replace(/\D/g, '');
  if (lead.name.length < 2 || digits.length < 9 || digits.length > 15) {
    return res.status(400).json({ ok: false, error: 'validation' });
  }

  const { TG_BOT_TOKEN, TG_CHAT_ID, BITRIX_WEBHOOK_URL } = process.env;
  const jobs = [];
  if (TG_BOT_TOKEN && TG_CHAT_ID) jobs.push(sendTelegram(lead, TG_BOT_TOKEN, TG_CHAT_ID));
  if (BITRIX_WEBHOOK_URL) jobs.push(sendBitrix(lead, BITRIX_WEBHOOK_URL));

  if (!jobs.length) {
    console.error('lead: TG_BOT_TOKEN/TG_CHAT_ID yoki BITRIX_WEBHOOK_URL sozlanmagan');
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  const results = await Promise.allSettled(jobs);
  results.filter(r => r.status === 'rejected').forEach(r => console.error('lead:', r.reason && r.reason.message));
  if (!results.some(r => r.status === 'fulfilled')) {
    return res.status(502).json({ ok: false, error: 'delivery_failed' });
  }
  return res.status(200).json({ ok: true });
};

async function sendTelegram(lead, token, chatIds) {
  const utm = UTM_KEYS.map(k => lead[k]).filter(Boolean).join(' / ');
  const lines = ['<b>Yangi ariza — Moskva intensiv</b>', ''];
  lines.push(`Ism: ${esc(lead.name)}`);
  lines.push(`Telefon: ${esc(lead.phone)}`);
  if (lead.business) lines.push(`Soha: ${esc(lead.business)}`);
  lines.push(`Tarif: ${esc(lead.tariff || 'tanlanmagan')}`);
  if (utm) lines.push(`UTM: ${esc(utm)}`);
  if (lead.referrer) lines.push(`Qayerdan: ${esc(lead.referrer)}`);
  const text = lines.join('\n');
  const ids = chatIds.split(',').map(s => s.trim()).filter(Boolean);

  await Promise.all(ids.map(async (chat_id) => {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8000)
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.ok) throw new Error(`telegram ${r.status}: ${data.description || 'xato'}`);
  }));
}

async function sendBitrix(lead, webhook) {
  const base = webhook.endsWith('/') ? webhook : webhook + '/';
  const comments = [
    `Tarif: ${lead.tariff || 'tanlanmagan'}`,
    lead.business && `Biznes sohasi: ${lead.business}`,
    lead.page && `Sahifa: ${lead.page}`
  ].filter(Boolean).join('\n');

  const r = await fetch(base + 'crm.lead.add.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fields: {
        TITLE: `Moskva intensiv — ${lead.name}`,
        NAME: lead.name,
        PHONE: [{ VALUE: lead.phone, VALUE_TYPE: 'WORK' }],
        SOURCE_ID: 'WEB',
        SOURCE_DESCRIPTION: 'Landing: Moskva intensiv',
        COMMENTS: comments,
        UTM_SOURCE: lead.utm_source,
        UTM_MEDIUM: lead.utm_medium,
        UTM_CAMPAIGN: lead.utm_campaign,
        UTM_CONTENT: lead.utm_content,
        UTM_TERM: lead.utm_term
      },
      params: { REGISTER_SONET_EVENT: 'Y' }
    }),
    signal: AbortSignal.timeout(8000)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(`bitrix ${r.status}: ${data.error_description || data.error || 'xato'}`);
}
