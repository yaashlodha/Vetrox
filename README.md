# Vetrox Website

Landing page and contact inquiry service for **Vetrox Private Limited** (`www.vetrox.co.in`).

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (optional in local dev; if omitted, contact submissions run in simulation mode and log to the console):
   ```env
   EMAIL_USER=info@vetrox.co.in
   EMAIL_PASS=your_smtp_password_or_app_password
   EMAIL_HOST=smtp.titan.email
   EMAIL_PORT=465
   EMAIL_SECURE=true
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Run Express + Vite middleware dev server on `http://localhost:3000`
- `npm run lint` — Type-check with TypeScript (`tsc --noEmit`)
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview the built site locally
- `npm run clean` — Remove `dist/`
