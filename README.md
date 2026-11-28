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

You can set this up before launch. Use the Node.js runtime on Vercel and set `SITE_URL` to the public origin before the production build for canonical URLs and the sitemap.

1. In Cloudflare Turnstile, add a widget on the free plan and choose **Managed**. Add the hostnames that will serve the form, such as your production domain and a stable preview hostname if you need one. Enter the widget keys in `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. List the same exact hostnames in `TURNSTILE_HOSTNAMES`, separated by commas and without schemes or ports. The form applies the light theme and `interaction-only` appearance. [Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/)
2. Create an Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to its REST credentials. Use one database per environment so local and preview tests have their own limits. The shared Redis limit is three verified submission attempts per IP in any ten minutes, including attempts where delivery fails. [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)
3. Set `CONTACT_TO` to your Outlook address, `RESEND_API_KEY` to a sending key, and `CONTACT_FROM` to a sender on a domain verified in Resend. Keep the Turnstile secret, Redis token, and Resend key server-side. Add the variables to the relevant Vercel environments and deploy or redeploy. [Vercel environment variables](https://vercel.com/docs/environment-variables)

Vercel supplies the client IP through `x-vercel-forwarded-for`. For another production host, set `CONTACT_CLIENT_IP_HEADER` to a header your trusted reverse proxy overwrites with a single client IP. The form requires working Turnstile, Redis, and Resend settings. It validates the fields and honeypot, verifies the single-use token with Cloudflare, and checks Redis before calling Resend. The success card means Resend accepted the message for delivery. [Vercel request headers](https://vercel.com/docs/headers/request-headers)

### Test the form locally

1. Copy `.env.example` to `.env.local` if you do not already have it. Use a test Redis database and restart `npm run dev` after changing variables. Local development uses the loopback IP for the rate limit when no trusted proxy header is configured.
2. Use Cloudflare’s passing test site key `1x00000000000000000000AA` with the passing test secret `1x0000000000000000000000000000000AA`. Test keys work under local `npm run dev`, which accepts the dummy verification hostname. For a failure after clicking Send, keep that site key and use the already-redeemed test secret `3x0000000000000000000000000000000AA`. Confirm that the inline error appears, the widget requests a fresh token, and the draft stays filled in. Use the interactive test site key `3x00000000000000000000FF` with the passing secret to check the challenge on mobile. [Cloudflare test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
3. To test delivery, use a Resend test setup and a recipient you control. With `CONTACT_FROM=onboarding@resend.dev`, Resend’s test sender requires the recipient to match the account email. Verify that the success card appears after acceptance and check the inbox separately. With a fresh test database and passing keys, send three submissions, then confirm a fourth from the same IP shows the rate-limit error. Test real hostname and action validation in a preview deployment with real Turnstile keys. [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)

See [TASKS.md](TASKS.md) for verification status and pending content.
