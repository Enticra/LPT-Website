// Shared helpers for the inquiry API (files starting with _ are not deployed as routes).
export const STUDIO_NAME = "LPT | Let's Party Together";

export const CELEBRATIONS = {
  weddings: 'Weddings', cultural: 'Cultural & Ritual Gatherings', birthdays: 'Birthdays & Milestones',
  themed: 'Themed Celebrations', showers: 'Baby Showers & Social Parties', corporate: 'Corporate Gatherings',
  other: 'Something else entirely'
};
const SERVICES = ['Event Planning', 'Décor & Design', 'Event Rentals', 'Not sure yet'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const clean = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const oneLine = v => clean(v).replace(/[\r\n]+/g, ' ');
export const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function validate(b) {
  const d = {
    name: oneLine(b.name), email: oneLine(b.email), phone: oneLine(b.phone),
    type: oneLine(b.type), date: oneLine(b.date), tentative: !!b.tentative,
    location: oneLine(b.location), guests: oneLine(b.guests), budget: oneLine(b.budget),
    services: (Array.isArray(b.services) ? b.services : b.services ? [b.services] : []).map(oneLine).filter(s => SERVICES.includes(s)),
    message: clean(b.message, 5000), source: oneLine(b.source)
  };
  const errors = {};
  if (d.name.length < 2) errors.name = 'Please share your name.';
  if (!EMAIL_RE.test(d.email)) errors.email = 'Please enter a valid email address.';
  if (d.phone && !/^[+()\-.\s\d]{7,20}$/.test(d.phone)) errors.phone = 'Please use digits, spaces or dashes only.';
  if (!CELEBRATIONS[d.type]) errors.type = 'Please choose a celebration type.';
  if (d.date && !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) errors.date = 'Please use a valid date.';
  if (d.message.length < 10) errors.message = 'Please tell us a little about your celebration.';
  return { d, errors };
}

export function inquiryEmail(d, id) {
  const occasion = CELEBRATIONS[d.type];
  const when = d.date ? d.date + (d.tentative ? ' (tentative)' : '') : (d.tentative ? 'Still exploring' : 'Not given');
  const rows = [
    ['Name', d.name], ['Email', d.email], ['Phone', d.phone || 'Not given'], ['Celebration', occasion], ['Event date', when],
    ['Location', d.location || 'Not given'], ['Guests', d.guests || 'Not given'], ['Budget', d.budget || 'Prefer to discuss'],
    ['Services', d.services.join(', ') || 'Not given'], ['Found us via', d.source || 'Not given'], ['Inquiry #', String(id)]
  ];
  const text = `New celebration inquiry\n\n${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\nTheir celebration:\n${d.message}\n\nReply to this email to answer ${d.name} directly.`;
  const html = `<div style="font-family:Georgia,serif;max-width:620px;margin:auto;color:#2a1b17">
    <div style="background:#0d5634;color:#fff;padding:22px 26px;border-radius:12px 12px 0 0">
      <div style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;opacity:.85">New celebration inquiry</div>
      <div style="font-size:26px;margin-top:6px">${esc(d.name)} · ${esc(occasion)}</div>
    </div>
    <table style="width:100%;border-collapse:collapse;background:#fffbf2;font-family:Arial,sans-serif;font-size:14px">
      ${rows.map(([k, v]) => `<tr><td style="padding:10px 26px;color:#5b4a44;width:150px;border-bottom:1px solid #eadfcc">${esc(k)}</td><td style="padding:10px 26px;border-bottom:1px solid #eadfcc;font-weight:600">${esc(v)}</td></tr>`).join('')}
    </table>
    <div style="background:#fffbf2;padding:20px 26px 26px;border-radius:0 0 12px 12px;font-family:Arial,sans-serif">
      <div style="font-size:13px;color:#5b4a44;text-transform:uppercase;letter-spacing:.08em">Their celebration</div>
      <p style="font-size:15px;line-height:1.6;white-space:pre-wrap;margin:8px 0 18px">${esc(d.message)}</p>
      <a href="mailto:${esc(d.email)}" style="display:inline-block;background:#e8336d;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:700">Reply to ${esc(d.name.split(' ')[0])}</a>
    </div></div>`;
  return { subject: `New inquiry: ${occasion} from ${d.name}`, text, html };
}

export function autoReplyEmail(d) {
  const first = d.name.split(' ')[0];
  const text = `Hi ${first},\n\nThank you for telling us about your celebration! Maddie reads every inquiry personally and will be in touch soon to arrange a relaxed discovery chat.\n\nWarmly,\n${STUDIO_NAME}\nServing celebrations across New England, USA`;
  const html = `<div style="font-family:Georgia,serif;max-width:560px;margin:auto;color:#2a1b17;background:#fffbf2;padding:30px;border-radius:12px">
    <p style="font-size:22px;margin:0 0 14px">Hi ${esc(first)},</p>
    <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.65">Thank you for telling us about your celebration! Maddie reads every inquiry personally and will be in touch soon to arrange a relaxed discovery chat about your vision, priorities and questions.</p>
    <p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.65">Warmly,<br><b>${STUDIO_NAME}</b><br><span style="color:#5b4a44">Serving celebrations across New England, USA</span></p></div>`;
  return { subject: 'We received your celebration inquiry ✨', text, html };
}
