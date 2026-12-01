// Netlify funksiyasi: POST /rusintensiv/api/lead (manzil netlify.toml’da ulangan)
const { handleLead } = require('../../lib/lead');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: { Allow: 'POST' }, body: JSON.stringify({ ok: false, error: 'method_not_allowed' }) };
  }
  let body = {};
  try {
    const raw = event.isBase64Encoded ? Buffer.from(event.body || '', 'base64').toString('utf8') : event.body;
    body = JSON.parse(raw || '{}');
  } catch (_) { body = {}; }

  const { status, json } = await handleLead(body, process.env);
  return { statusCode: status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(json) };
};
