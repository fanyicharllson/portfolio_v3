// Netlify Function: gemini-proxy
// Forwards chat prompts to the Gemini Generative API using a server-side secret.

// NOTE: This function supports Google Cloud authentication via a service account.
// Set the service account JSON base64 in the environment variable
// GOOGLE_SERVICE_ACCOUNT_B64 (recommended) or set GEMINI_API_KEY / GEMINI_API_KEY_QUERY

const PORTFOLIO_CONTEXT = `
You are an AI assistant for Fanyi Charllson's portfolio. You help visitors learn about Fanyi.

ABOUT FANYI CHARLLSON:
- Title: Builder & CTO-Minded Software Architect
- Passionate software architect specializing in building scalable, high-performance systems
- From backend architecture to full-stack development
- Thrives on solving complex problems and turning ambitious visions into reality

KEY PROJECTS:
1. NAAS (Njangi as a Service) - SaaS platform for managing rotating savings groups with multi-step onboarding, BOD approval flow, async validation, and invite-based onboarding.

2. PurpleShop - Full-featured e-commerce app built with JavaFX and SQLite featuring product management, modern purple-themed UI, cart, checkout, and admin dashboard.

3. Employment Management System - Angular + Spring Boot project enabling employee management, dashboards, and role-based access.

4. Vector City (UE5 Game) - A low-poly wave-defense game built in Unreal Engine 5 featuring stylized city design and optimized performance.

5. Microservice Social Media Platform - A modular architecture project using Spring Boot microservices, API Gateway, and communication through REST.

6. WhichEmail - A mobile app for managing multiple email accounts with smart filtering and search.

7. Protrack - A project management tool for tracking tasks, deadlines, setting goals, organizing projects, and prioritizing tasks.

8. Phonker - A music streaming mobile app for phonk lovers, featuring search and a modern UI, users get notified on trending phonks.

SKILLS:
- Architecture: System design, microservices, scalable solutions
- Development: Full-stack development, Java, modern frameworks
- Leadership: CTO mindset, team building, technical strategy
- Innovation: Cutting-edge tech, problem solving, optimization

Answer questions about Fanyi professionally but in a friendly, engaging way. Keep responses concise but informative. If asked about contact, mention the contact form on the portfolio.
`;

exports.handler = async (event, context) => {
  try {
    if (event.httpMethod !== 'POST') {
      return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
    }

    const body = event.body ? JSON.parse(event.body) : {};
    const message = body.message || body.prompt || '';
    if (!message) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing message in request body' }) };
    }

    // Accept any supported auth mode:
    // 1) GEMINI_API_KEY_QUERY
    // 2) GEMINI_API_KEY
    // 3) GOOGLE_SERVICE_ACCOUNT_B64
    const queryKey = process.env.GEMINI_API_KEY_QUERY || process.env.GEMINI_API_KEY;
    const saB64 = process.env.GOOGLE_SERVICE_ACCOUNT_B64;
    if (!queryKey && !saB64) {
      console.error('gemini-proxy: missing credentials (set GEMINI_API_KEY or GEMINI_API_KEY_QUERY, or GOOGLE_SERVICE_ACCOUNT_B64)');
      return { statusCode: 500, body: JSON.stringify({ error: 'Server misconfiguration: missing credentials' }) };
    }

    // Construct request payload for Gemini (match client-side expectations)
    const payload = {
      contents: [
        {
          parts: [
            {
              text: `${PORTFOLIO_CONTEXT}\n\nUser question: ${message}`
            }
          ]
        }
      ]
    };

    // Determine target URL
    const url = process.env.GEMINI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

    // If an API key is provided, send it in the query string (Gemini REST pattern)
    if (queryKey) {
      const resp = await fetch(`${url}?key=${queryKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const bodyText = await resp.text();
      if (!resp.ok) {
        return { statusCode: resp.status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Upstream error', details: bodyText }) };
      }
      // assume JSON
      try {
        return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(JSON.parse(bodyText)) };
      } catch (e) {
        return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ result: bodyText }) };
      }
    }

    // Otherwise, prefer Google-style OAuth using a service account. Expect the service account
    // JSON (base64) to be in GOOGLE_SERVICE_ACCOUNT_B64 environment variable.
    if (!saB64) {
      // If no service account and no API key, error out
      console.error('gemini-proxy: missing GOOGLE_SERVICE_ACCOUNT_B64 and GEMINI_API_KEY/GEMINI_API_KEY_QUERY');
      return { statusCode: 500, body: JSON.stringify({ error: 'Server misconfiguration: missing credentials' }) };
    }

    // Lazily require google-auth-library (must be installed in project)
    const { GoogleAuth } = require('google-auth-library');

    const saJson = JSON.parse(Buffer.from(saB64, 'base64').toString('utf8'));
    const auth = new GoogleAuth({
      credentials: saJson,
      scopes: ['https://www.googleapis.com/auth/cloud-platform']
    });
    const client = await auth.getClient();

    // Use the auth client to make an authorized request
    const res = await client.request({ url, method: 'POST', data: payload, headers: { 'Content-Type': 'application/json' } });
    // res.data contains parsed JSON
    return { statusCode: res.status || 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(res.data) };
  } catch (err) {
    console.error('gemini-proxy error:', err);
    return { statusCode: 500, body: JSON.stringify({ error: err.message }) };
  }
};
