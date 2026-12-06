// Vercel serverless function: relays the contact form to the inbox through FormSubmit.
// The visitor's browser only talks to this site (/api/contact), so the form still works
// on networks where formsubmit.co itself is unreachable. The destination is fixed here,
// never taken from the request, so this cannot be used to mail anyone else.
const TO = 'mohammadaliomari30@gmail.com';
const MAX_FIELD = 6000;

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ success: 'false', message: 'Method not allowed' });
  }

  let data = req.body;
  if (typeof data === 'string') { try { data = JSON.parse(data); } catch (e) { data = null; } }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ success: 'false', message: 'Invalid body' });
  }

  // Keep only short string fields; drop anything that could redirect delivery.
  const clean = {};
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'string' || k.length > 80) continue;
    if (/^_(cc|bcc|next|webhook|autoresponse|url)$/i.test(k)) continue;
    clean[k] = v.slice(0, MAX_FIELD);
  }

  const site = `https://${req.headers['x-forwarded-host'] || req.headers.host}`;
  try {
    const r = await fetch(`https://formsubmit.co/ajax/${TO}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json', Origin: site, Referer: `${site}/` },
      body: JSON.stringify(clean),
    });
    const text = await r.text();
    let out;
    try { out = JSON.parse(text); } catch (e) { out = { success: 'false', message: text.slice(0, 300) }; }
    return res.status(r.ok ? 200 : 502).json(out);
  } catch (err) {
    return res.status(502).json({ success: 'false', message: 'Relay failed' });
  }
};
