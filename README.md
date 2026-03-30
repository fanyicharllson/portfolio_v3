Charllson Portfolio (v3)

A simple, responsive personal portfolio built with HTML, CSS and JavaScript with Gemini AI intergrated into it. This repository contains the source for `index.html` plus styles, scripts and assets used to present projects, skills and contact information.

Project structure

- index.html — main page
- css/
  - style.css — primary styles
  - animations.css — animation helpers
  - responsive.css — responsive rules
- js/
  - main.js — main site scripts
  - animation.js — animation helpers
  - ai-chat.js —  chat/AI helper
- assets/
  - images/ — profile and project images
  - icons/ — favicon and icon assets

Features

- Responsive hero, projects and contact sections
- Animated background and micro-interactions
- Custom cursor and profile card
- Simple contact form (front-end only)

Getting started

1. Open the project
   - Clone or download the project folder to your machine.
2. Serve or open `index.html`
   - For the best dev experience, serve the folder using a local static server (recommended):

```powershell
# Using VS Code Live Server (recommended)
# Install the Live Server extension, then click "Go Live" in the status bar.

# Or use Python's simple HTTP server from PowerShell (if Python is installed):
python -m http.server 5500
# Then open http://localhost:5500 in your browser
```

3. Development notes
   - CSS is in `css/`. Edit `style.css` for layout and colors.
   - JS is in `js/`. `main.js` includes interactive behavior.
   - Add or replace images in `assets/images/`.

Favicon

- A scalable SVG favicon is included at `assets/icons/favicon.svg` and referenced from `index.html`.
- Browsers cache favicons aggressively. If you update the icon, force-refresh the page, open the site in an Incognito window, or temporarily change the filename (e.g., `favicon-v2.svg`) to force a reload.
- To support older browsers, consider adding a multi-resolution `favicon.ico` (16x16, 32x32) and PNG variants (32x32, 192x192) and reference them in the head.

Deployment

- This is a static site — deployable to GitHub Pages, Netlify, Vercel, or any static host.
- If deploying to GitHub Pages, put `index.html` at the repository root (already set) and enable Pages in the repo settings.

AI chat setup (Gemini + Netlify Functions)

The chat UI in `js/ai-chat.js` calls `/.netlify/functions/gemini-proxy`.
That means AI responses work only when the site is served with Netlify Functions (Netlify deploy or `netlify dev`).

1. Required environment variable (choose one auth mode)
   - `GEMINI_API_KEY` (recommended simple setup)
   - or `GEMINI_API_KEY_QUERY`
   - or `GOOGLE_SERVICE_ACCOUNT_B64` (advanced)

2. Where to set it
   - Netlify dashboard: Site settings -> Environment variables
   - Local dev: a `.env` file used by Netlify CLI

3. Local run
```powershell
npm install
npx netlify dev
```

Troubleshooting

- `500 Server misconfiguration: missing credentials`
  - Add one of the env vars above and redeploy/restart dev server.

- `429` or quota/rate-limit upstream error
  - Your key is valid but temporarily rate-limited or quota-limited.
  - Waiting can help for short rate limits; if your daily quota is exhausted, it resets based on your Google AI plan/billing cycle.

- `403` upstream error
  - Key exists but API access is blocked (wrong project, missing API enablement, or restricted key).

Contact form email delivery

The contact form now posts to the Netlify Function `/.netlify/functions/contact-email`.
To receive emails from submitted form data, configure these environment variables:

- `RESEND_API_KEY`: API key from Resend
- `CONTACT_TO_EMAIL`: your inbox email address (where submissions should arrive)
- `CONTACT_FROM_EMAIL`: sender address verified in Resend (example: `Portfolio <noreply@yourdomain.com>`)

Local testing

1. Set env vars in the current PowerShell terminal:
```powershell
$env:RESEND_API_KEY="your_resend_api_key"
$env:CONTACT_TO_EMAIL="you@example.com"
$env:CONTACT_FROM_EMAIL="Portfolio <noreply@yourdomain.com>"
```
2. Run Netlify dev server:
```powershell
npx netlify dev
```
3. Submit the contact form in the browser and verify success message + inbox delivery.

Production setup

Set the same variables in Netlify Site settings -> Environment variables, then deploy:

```powershell
netlify deploy --prod
```

Attribution and license

- Images in `assets/images/` should be your own or properly licensed.
- This repository doesn't include a license file. Add `LICENSE` if you want to open-source the project.

Contact

- Author: Charllson
- Reach: update the email/links in `index.html` contact section to your real email and profiles.

---
