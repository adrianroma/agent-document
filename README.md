# Document Desk

A Vercel-ready Next.js workspace for loading, classifying, and comparing two text-readable files. The simple view shows both files side by side; Git-style diff highlights added and removed lines using the `diff` package.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set a long, random `AUTH_SECRET`.
3. Run `npm run dev`, then open `http://localhost:3000`.

The local demo login defaults to `agent@document.com` / `+Mexico1`. Set `APP_USERNAME` and `APP_PASSWORD` in `.env.local` to override those values. Set all three variables in Vercel project settings before deploying; production requires `AUTH_SECRET`.

## Use

- Load two supported text or source files on `/`.
- Review the detected classification and continue to `/dashboard`.
- Or use **Classify one document** on `/` for a file-type summary and locally suggested topic tags.
- Choose **Simple comparison** or **Git-style diff** from the dashboard dropdown.
- Use the **Español / English** button on any page to change the interface language.
- Sign in at `/login` to access the dashboard. The dashboard session expires after eight hours.

File contents are read, classified, and compared in the browser, are limited to 2 MB per file, and are not sent to the server. Single-document topic tags are suggested from a small set of matching terms in the file name and content. Authentication is a simple single-user gate, not a replacement for a full identity provider or multi-user authorization system.
