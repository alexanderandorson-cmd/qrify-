# QRify — Smart QR Code Generator

Generate static, scannable QR codes locally, customize their appearance and export PNG, SVG, JPEG or WebP. The supplied QRify logo is used for site branding.

## Run locally

Install Node.js 22.12 or newer, then run

```sh
npm install
npm run dev
```

Open the URL printed by Vite. QR generation works without an account or database. For the API, run `npm start` in another terminal. For production, run `npm run build` followed by `npm start` and open port 3001.

## Accounts and saved codes

Create a Supabase project and run `supabase/schema.sql` in its SQL editor. Copy `.env.example` to `.env` and set the project URL and public anon key. Restart the API. Enable email authentication in Supabase and configure your site URL and email confirmation redirects. Never use a service-role key in the browser. Accounts support sign-up, sign-in, saved code retrieval and deletion. Wi-Fi codes are excluded from account storage. Uploaded center logos are not stored with saved configurations.

## Deployment

For Vercel, import this directory as a project, use the included configuration and set `SUPABASE_URL` and `SUPABASE_ANON_KEY` in project environment settings. Configure Supabase authentication redirect URLs for the deployed domain. Alternatively deploy the Node server with the built `dist` directory on a Node hosting service.

## Verification

```sh
npm test
npm run build
```

The browser smoke test requires Microsoft Edge and a running Vite server on port 5173. Run `node tests/browser.mjs` from this directory.

## Notes

Codes encode their content directly. A static code cannot change its destination after creation. Use strong contrast and sufficient margins, and scan-test customized codes before printing. QR data stays in the browser until explicitly saved to an account.
