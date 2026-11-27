# Portfolio v2 — Codex handoff

The live Figma file is the editable design source. This package contains implementation instructions, frame links and design tokens, not the native .fig file or PNG exports. Figma generated export URLs, but the execution environment could not download them. Export the five V2 frames manually in Figma (select frames, Export > PNG), and place them in `references/` if you want offline screenshots. Use File > Save local copy if available for an editable .fig backup.

## Start
1. Extract this ZIP to a new project folder and open it in Codex.
2. Connect the Figma plugin/MCP server in Codex and authenticate with your Figma account.
3. Paste the contents of CODEX_PROMPT.md into Codex. Ask it to read AGENTS.md, inspect the linked frames, build, and test.
4. Run `npm run dev` in the generated app after dependencies are installed. Open the local URL printed by the terminal.

See DESIGN.md for page links and layout guidance. The portrait, hobbies, repository URLs, and project screenshots are pending. Do not deploy an unconfigured contact form or publish private resume files.

## Run the portfolio locally

Run these commands from this directory with Node.js 24 LTS and npm.

```bash
npm ci
npm run dev
```

Open the local URL printed by Next.js. To check a change, run `npm run lint`, `npm run typecheck`, and `npm run build`. Run `npm start` to serve the production build.

## Update content

- Add a record to `src/content/projects.ts` with a unique URL-friendly slug, one or more category keys, a short factual summary, and an illustration. The catalog, filters, detail route, and sitemap use that same list. Add section text, screenshots, or links as they become available.
- Set a project's `cover` or `screenshots` with a path under `public/` and descriptive alt text. Existing illustrations require no image files.
- Update `src/content/profile.ts` for the portrait, hobbies, public résumé, and profile links. Add only a résumé PDF approved for public download.
- The homepage and featured project page play `public/video.webm` in the portfolio player. To replace the source, set `SPOTLIGHT_VIDEO_SRC` to a local public path or a direct HTTPS video URL that supports byte ranges. Use an empty value for YouTube-only playback. Rebuild before serving production so the pre-rendered detail page picks up changes.
- The local recording and YouTube fallback both start at 1:12. To change the local start, set `SPOTLIGHT_VIDEO_START_SECONDS`. Set it to 0 for a clip that already starts at the desired point.

## Configure contact and production hosting

Set `CONTACT_TO` to your Outlook address, `RESEND_API_KEY` to a server-side Resend key, and `CONTACT_FROM` to a sender on a domain verified in Resend. Replies can go to the visitor's address. The portfolio displays an unavailable message until these credentials are configured. For a local inbox test, use `CONTACT_FROM=onboarding@resend.dev` and a sending API key from a Resend account registered with the same address as `CONTACT_TO`. For a public deployment, use the verified sender. Put the key in your local `.env.local` or your host's secret settings. Resend acceptance and Outlook inbox delivery are separate events.

Deploy as a Next.js application with a Node.js runtime to support contact delivery. Set `SITE_URL` to the public origin before the production build for canonical URLs and the sitemap. The contact form uses a honeypot and an in-memory limit per server instance. If running behind a trusted reverse proxy that overwrites a client IP header, set `CONTACT_CLIENT_IP_HEADER` to that header name. Without that setting, the limiter uses a shared bucket. On multi-instance or serverless hosting, configure a shared edge rate limit for contact POSTs.

See [TASKS.md](TASKS.md) for verification status and pending content.
