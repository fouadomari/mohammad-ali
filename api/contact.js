// Vercel serverless function: emails each contact-form letter straight to Gmail over SMTP.
// The visitor's browser only talks to this site (/api/contact), so it works on any network.
//
// Setup (once, in Vercel → Project → Settings → Environment Variables):
//   GMAIL_USER          mohammadaliomari30@gmail.com
//   GMAIL_APP_PASSWORD  a Google "App Password" (Google Account → Security → 2-Step
//                       Verification → App passwords). Never commit it to the repo.
// Then redeploy. The destination is fixed here, never taken from the request.
const nodemailer = require('nodemailer');

const TO = 'mohammadaliomari30@gmail.com';
const MAX_FIELD = 6000;
const LETTER_KEY = 'المراسلة الرسمية';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const oneLine = (s) => String(s || '').replace(/[\r\n]+/g, ' ').trim();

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
  const field = (k) => (typeof data[k] === 'string' ? data[k].slice(0, MAX_FIELD) : '');

  const letter = field(LETTER_KEY);
  const replyTo = oneLine(field('_replyto'));
  if (!letter.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo)) {
    return res.status(400).json({ success: 'false', message: 'Missing fields' });
  }

  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    return res.status(500).json({ success: 'false', message: 'Mail is not configured' });
  }

  // Details table under the letter (every visible field except internal "_" keys).
  const rows = Object.keys(data)
    .filter((k) => k !== LETTER_KEY && !k.startsWith('_') && typeof data[k] === 'string')
    .map((k) => `<tr><th style="text-align:right;padding:6px 10px;background:#f4efe1;border:1px solid #e2d9bf;white-space:nowrap">${esc(k)}</th><td style="padding:6px 10px;border:1px solid #e2d9bf">${esc(field(k))}</td></tr>`)
    .join('');

  const html = `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.9;color:#1b1b1b">
  <div style="white-space:pre-wrap;border-right:4px solid #C9A84C;padding:14px 18px;background:#fbf9f3">${esc(letter)}</div>
  <table style="border-collapse:collapse;margin-top:18px;font-size:13px">${rows}</table>
</div>`;

  try {
    const transport = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
    await transport.sendMail({
      from: { name: 'الموقع الرسمي — مراسلة رسمية', address: user },
      to: TO,
      replyTo,
      subject: oneLine(field('_subject')) || 'مراسلة رسمية',
      text: letter,
      html,
    });
    return res.status(200).json({ success: 'true' });
  } catch (err) {
    console.error('sendMail failed:', err && err.message);
    return res.status(502).json({ success: 'false', message: 'Send failed' });
  }
};
