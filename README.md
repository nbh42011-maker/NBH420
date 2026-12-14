# NBH420 CHECKER

A dark, red-accented, local-first account inventory dashboard using the NBH420 monkey mascot.

## Features

- Dashboard with total, active, needs-review, and archived counts
- Account inventory for gaming and online-service platforms
- Add, edit, search, filter, and remove account records
- JSON backup and restore
- CSV export
- Responsive desktop and mobile layout
- Local browser storage

## Privacy design

This project stores only account inventory metadata in the current browser. It is not an authentication checker and does not sign in to third-party services.

**Never enter passwords, 2FA codes, recovery codes, session cookies, access tokens, or other authentication secrets.** The app has no server and does not transmit inventory data to a backend. Clearing browser data may remove locally stored entries, so export a backup when needed.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Production build

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy

The `dist/` directory can be deployed to a static hosting provider such as GitHub Pages, Netlify, or Cloudflare Pages. For GitHub Pages, configure the repository's Pages workflow/build process to run `npm ci && npm run build` and publish `dist/`.

## Project structure

```text
NBH420-CHECKER/
├── public/
│   └── monkey-logo.jpeg
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
└── README.md
```

## Technology

- React 18
- TypeScript
- Vite
- Lucide icons
- Browser localStorage

## License

Add a license before accepting external contributions or redistributing the project.
