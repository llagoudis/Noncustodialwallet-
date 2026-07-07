# Layer2wallet

Standalone **non-custodial retail wallet** web app for on-ramp partner onboarding (MoonPay, etc.).

This is **separate from ZK Gate** (`zk-gate.com`). Do not mix branding, domains, or deployments.

## Domains (target)

- `www.layer2wallet.com` — marketing
- `app.layer2wallet.com` — wallet app (this project)

## Features

- Create / import wallet (username + recovery phrase)
- Buy crypto (Visa / Mastercard via external payment provider)
- Send / receive crypto on Polygon
- Non-custodial — keys encrypted locally; we do not custody funds

## Local development

```bash
cp .env.example .env.development
npm install
npm start
```

Open http://localhost:3000

## Build

```bash
npm run build
```

Deploy the `build/` folder to Vercel or static hosting for `app.layer2wallet.com`.
