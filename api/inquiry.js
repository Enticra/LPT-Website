// POST /api/inquiry — saves the inquiry in Neon, then emails the studio (and a confirmation to the customer).
import { neon } from '@neondatabase/serverless';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import { STUDIO_NAME, validate, inquiryEmail, autoReplyEmail } from './_lib.js';

const env = (k, d = '') => process.env[k] ?? d;
const RATE_LIMIT = 5;            // inquiries per IP...
const RATE_WINDOW_MIN = 15;      // ...per this many minutes

let sql = null, transporter = null, schemaReady = null;

export function _setDeps(deps) { ({ sql, transporter } = deps); schemaReady = null; } // used by local tests

function getSql() { return sql ??= neon(env('DATABASE_URL')); }
function getTransporter() {
  return transporter ??= nodemailer.createTransport({
    host: env('SMTP_HOST'), port: Number(env('SMTP_PORT', 465)), secure: env('SMTP_SECURE', 'true') === 'true',
    auth: { user: env('SMTP_USER'), pass: env('SMTP_PASS') }
  });
}

async function ensureSchema(db) {
  return schemaReady ??= (async () => {
    await db`CREATE TABLE IF NOT EXISTS inquiries (
      id bigserial PRIMARY KEY,
      created_at timestamptz NOT NULL DEFAULT now(),
      name text NOT NULL, email text NOT NULL, phone text,
      celebration text NOT NULL, event_date date, tentative boolean NOT NULL DEFAULT false,
      location text, guests text, budget text, services text[] NOT NULL DEFAULT '{}',
      message text NOT NULL, source text,
      ip_hash text, email_status text NOT NULL DEFAULT 'pending'
    )`;
    await db`CREATE INDEX IF NOT EXISTS inquiries_ip_recent ON inquiries (ip_hash, created_at)`;
  })().catch(e => { schemaReady = null; throw e; });
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'Method not allowed' }); }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  b ??= {};

  // Spam traps: hidden field must stay empty; form must have been open at least 3 seconds.
  if (b.company || (b.startedAt && Date.now() - Number(b.startedAt) < 3000)) return res.status(200).json({ ok: true });

  const { d, errors } = validate(b);
  if (Object.keys(errors).length) return res.status(422).json({ ok: false, errors });

  const INQUIRY_TO = env('INQUIRY_TO');
  if (!env('DATABASE_URL') && !sql) return res.status(503).json({ ok: false, error: 'Inquiry storage is not configured.' });

  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const ipHash = crypto.createHash('sha256').update(ip + env('IP_SALT', 'lpt')).digest('hex').slice(0, 32);
  const db = getSql();

  let id;
  try {
    await ensureSchema(db);
    const [{ n }] = await db`SELECT count(*)::int AS n FROM inquiries
      WHERE ip_hash = ${ipHash} AND created_at > now() - make_interval(mins => ${RATE_WINDOW_MIN})`;
    if (n >= RATE_LIMIT) return res.status(429).json({ ok: false, error: 'Too many inquiries from this connection. Please try again later or email us directly.' });
    const rows = await db`INSERT INTO inquiries
      (name, email, phone, celebration, event_date, tentative, location, guests, budget, services, message, source, ip_hash)
      VALUES (${d.name}, ${d.email}, ${d.phone || null}, ${d.type}, ${d.date || null}, ${d.tentative}, ${d.location || null},
              ${d.guests || null}, ${d.budget || null}, ${d.services}, ${d.message}, ${d.source || null}, ${ipHash})
      RETURNING id`;
    id = rows[0].id;
  } catch (e) {
    console.error('[lpt] database error:', e.message);
    return res.status(500).json({ ok: false, error: 'We could not save your inquiry just now.' });
  }

  // The inquiry is safely stored; now email it.
  let status = 'sent';
  try {
    if (!INQUIRY_TO) throw new Error('INQUIRY_TO not set');
    const mail = getTransporter();
    const from = env('MAIL_FROM', env('SMTP_USER'));
    await mail.sendMail({ from: `"${STUDIO_NAME} Website" <${from}>`, to: INQUIRY_TO, replyTo: `"${d.name}" <${d.email}>`, ...inquiryEmail(d, id) });
    if (env('AUTO_REPLY', 'true') === 'true') {
      await mail.sendMail({ from: `"${STUDIO_NAME}" <${from}>`, to: d.email, replyTo: INQUIRY_TO.split(',')[0], ...autoReplyEmail(d) })
        .catch(e => console.error('[lpt] auto-reply failed:', e.message));
    }
  } catch (e) {
    status = 'failed: ' + e.message.slice(0, 180);
    console.error('[lpt] studio email failed for inquiry', id, e.message);
  }
  try { await db`UPDATE inquiries SET email_status = ${status} WHERE id = ${id}`; } catch { /* non-fatal */ }

  // Saved either way, so the visitor's inquiry is not lost even if email failed.
  return res.status(200).json({ ok: true, id: Number(id) });
}
