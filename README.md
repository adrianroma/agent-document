# Document Desk

A Vercel-ready Next.js workspace for classifying Mexican documents and comparing text-readable files. The simple view shows both files side by side; Git-style diff highlights added and removed lines using the `diff` package.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local`, set a long, random `AUTH_SECRET`, and add an OpenAI API key in `OPENAI_API_KEY`.
3. Run `npm run dev`, then open `http://localhost:3000`.

The local demo login defaults to `agent@document.com` / `+Mexico1`. Set `APP_USERNAME` and `APP_PASSWORD` in `.env.local` to override those values. Set `AUTH_SECRET`, `OPENAI_API_KEY`, and optionally `OPENAI_MODEL` in Vercel project settings before deploying.

## Use

- Load two supported text or source files on `/`.
- Review the detected classification and continue to `/dashboard`.
- On `/`, use **Classify Type Document** to classify a text, XML, PDF, or image as `factura`, `CURP`, or `comprobante de domicilio`. Results include a confidence level and brief evidence signals.
- Choose **Simple comparison** or **Git-style diff** from the dashboard dropdown.
- Use the **Español / English** button on any page to change the interface language.
- Sign in at `/login` to access the dashboard. The dashboard session expires after eight hours.

Document classification sends the selected file to the server and then to the configured OpenAI model; the provider API key remains server-side. The classifier accepts files up to 2 MB and is instructed not to return full CURP values or account identifiers. The two-file comparison remains browser-local. Authentication is a simple single-user gate, not a replacement for a full identity provider or multi-user authorization system.
