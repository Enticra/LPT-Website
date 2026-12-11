# LPT — Let's Party Together (Vercel + Neon)

- **Vercel** serves the static site and runs `api/inquiry.js` as a serverless function.
- **Neon** (Postgres) stores every inquiry in the `inquiries` table (created automatically on the first inquiry) and powers rate limiting.
- **Email**: each inquiry is emailed to `INQUIRY_TO` (Reply-To = the customer) and the customer gets a confirmation.
  If email fails, the inquiry is still saved, with `email_status` showing the error.

## Deploy

1. Push this folder to a GitHub repo and import it in Vercel (Framework preset: **Other**, no build command).
2. Vercel → Project → **Storage** → Create → **Neon**. This adds `DATABASE_URL` to the project automatically.
   (Or create a Neon project yourself and paste its pooled connection string as `DATABASE_URL`.)
3. Vercel → Settings → **Environment Variables**: add the values from `.env.example`
   (`INQUIRY_TO`, `MAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `IP_SALT`).
4. Redeploy, open `/#lets-talk` and send a test inquiry.
5. Add the domain under Vercel → Settings → Domains and update DNS where the domain is managed (Wix).

## See inquiries in Neon

```sql
SELECT id, created_at, name, email, celebration, event_date, guests, email_status
FROM inquiries ORDER BY created_at DESC;
```

Find failed emails: `SELECT * FROM inquiries WHERE email_status <> 'sent';`

## Deliverability
Send from a mailbox on the site's own domain and make sure the domain's SPF/DKIM records include your mail provider.
