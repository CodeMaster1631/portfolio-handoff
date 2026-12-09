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

## Search indexing

Set `SITE_URL` to the public HTTPS origin before the production build. Canonical URLs, social preview URLs, structured data, and the sitemap use this origin. After deployment, submit `/sitemap.xml` in [Google Search Console](https://search.google.com/search-console) and use URL Inspection to check the homepage and a project page.

## Toggle animated loading screens

Set `ENABLE_ROUTE_LOADERS=false` in `.env.local` to hide the animated loading screens on the homepage, work catalog, and project pages. Set it to `true` or leave it unset to show a randomly selected design when a route needs time to load. Restart `npm run dev` after editing the file. On Vercel, set the variable for Preview or Production and redeploy so pre-rendered pages pick up the change.

## Update content

- Add a record to `src/content/projects.ts` with a unique URL-friendly slug, one or more category keys, a short factual summary, and an illustration. The catalog, filters, detail route, and sitemap use that same list. Add section text, screenshots, or links as they become available.
- Set a project's `cover` or `screenshots` with a path under `public/` and descriptive alt text. Existing illustrations require no image files.
- Update `src/content/profile.ts` for the portrait, hobbies, public résumé, and profile links. Add only a résumé PDF approved for public download.
- The homepage and featured project page play `public/video.mp4` in the portfolio player. To replace the source, set `SPOTLIGHT_VIDEO_SRC` to a local public path or a direct HTTPS video URL that supports byte ranges. Use an empty value for YouTube-only playback. Rebuild before serving production so the pre-rendered detail page picks up changes.
- By default, the local recording and YouTube fallback both start at 1:12. To change the local start, set `SPOTLIGHT_VIDEO_START_SECONDS`. Set it to 0 for a clip that already starts at the desired point.

## Configure contact and production hosting

You can set this up before launch. Use the Node.js runtime on Vercel and set `SITE_URL` to the public origin before the production build for canonical URLs and the sitemap.

1. In Cloudflare Turnstile, add a widget on the free plan and choose **Managed**. Add the hostnames that will serve the form, such as your production domain and a stable preview hostname if you need one. Enter the widget keys in `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. List the same exact hostnames in `TURNSTILE_HOSTNAMES`, separated by commas and without schemes or ports. The form applies the light theme and `interaction-only` appearance. [Turnstile setup](https://developers.cloudflare.com/turnstile/get-started/)
2. Create an Upstash Redis database and set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` to its REST credentials. Use one database per environment so local and preview tests have their own limits. The shared Redis limit is three verified submission attempts per IP in any ten minutes, including attempts where delivery fails. [Upstash Redis REST API](https://upstash.com/docs/redis/features/restapi)
3. Set `CONTACT_TO` to your Outlook address, `RESEND_API_KEY` to a sending key, and `CONTACT_FROM` to a sender on a domain verified in Resend. Keep the Turnstile secret, Redis token, and Resend key server-side. Add the variables to the relevant Vercel environments and deploy or redeploy. [Vercel environment variables](https://vercel.com/docs/environment-variables)

Vercel supplies the client IP through `x-vercel-forwarded-for`. For another production host, set `CONTACT_CLIENT_IP_HEADER` to a header your trusted reverse proxy overwrites with a single client IP. The form requires working Turnstile, Redis, and Resend settings. It validates the fields and honeypot, verifies the single-use token with Cloudflare, and checks Redis before calling Resend. The success card means Resend accepted the message for delivery. [Vercel request headers](https://vercel.com/docs/headers/request-headers)

## Deployment guide

The homepage, work catalog, and project pages are ready for a first release. Project screenshots, certificate images, and copy refinements can follow. Before sharing the public URL, confirm that the hosted contact form reaches Outlook and that the files in `public/` are approved for public access.

### 1. Prepare the release

- Use `master` for production and `feature` for ongoing work. Run the checks below with Node.js 24 and npm. Release from a clean checkout of the reviewed commit, with deployment credentials stored in Vercel. Keep `.env.local` and `.vercel/` out of Git.
- All three résumé PDFs are currently tracked in `public/`. The site links to the general version, and the DE and AIML PDFs can still be opened by their direct URLs. If you only want the general PDF public, move the other copies outside `public/` and commit that change before deployment. Review the linked résumé and the demo video for public sharing. [Next.js public folder](https://nextjs.org/docs/pages/api-reference/file-conventions/public-folder)
- The demo is a roughly 28 MiB MP4. Test startup and seeking on the hosted site, especially on a phone. If playback is slow, you can optimize the video later or set `SPOTLIGHT_VIDEO_SRC` to an empty value in Vercel for the existing YouTube fallback. [Vercel deployment limits](https://vercel.com/docs/limits)

```bash
npm ci
npm run lint
npm run typecheck
npm run build
```

### 2. Link the Vercel project and set its environment

From the clean checkout, link to the existing Vercel project if you have one, or create it through the link prompt. Linking leaves you at the setup stage. Use the **Next.js** preset, the directory that contains `package.json` as the root, the default output directory, and **Node.js 24.x** in **Settings → Build and Deployment**. [Vercel CLI setup](https://vercel.com/docs/projects/deploy-from-cli) · [Node.js settings](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

```bash
npx vercel@latest login
npx vercel@latest link
```

Choose the production hostname shown under **Domains**, or add a custom domain if you have one. Pick a separate preview alias, such as `your-portfolio-preview.vercel.app`, and use the same alias each time you test. In Vercel's **Environment Variables**, enable access to System Environment Variables so the app can read `VERCEL` and choose Vercel's client IP header. Leave `CONTACT_CLIENT_IP_HEADER` empty. Enter the following values separately for **Preview** and **Production**. Changes apply on the next deployment. [Vercel environments](https://vercel.com/docs/environment-variables) · [Vercel system variables](https://vercel.com/docs/environment-variables/system-environment-variables)

| Variable | Preview | Production |
| --- | --- | --- |
| `SITE_URL` | Final public HTTPS origin, or leave unset | Final public HTTPS origin, with no path |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Real Managed widget keys for the preview hostname | Real Managed widget keys for the public hostname |
| `TURNSTILE_HOSTNAMES` | Exact preview alias, without `https://` | Exact public hostnames where the form is served, comma-separated |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Preview Redis database REST credentials | Production Redis database REST credentials |
| `CONTACT_FROM`, `CONTACT_TO`, `RESEND_API_KEY` | Preview sender, your Outlook recipient, and a Resend sending key | Verified domain sender, your Outlook recipient, and a Resend sending key |

Authorize the same hostnames in Cloudflare's widget settings. Cloudflare dummy keys are for local development. For preview testing, `onboarding@resend.dev` works when `CONTACT_TO` is the email associated with your Resend account. For the public launch, verify a domain you control in Resend and use a sender on that domain. Your Outlook address can stay as the recipient. [Turnstile hostname setup](https://developers.cloudflare.com/turnstile/additional-configuration/hostname-management/) · [Upstash REST credentials](https://upstash.com/docs/redis/features/restapi) · [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain) · [Resend verified domains](https://resend.com/docs/dashboard/domains/introduction)

### 3. Preview, then launch

Deploy a preview and assign the alias you registered with Turnstile. Use that alias in the browser so the token hostname matches `TURNSTILE_HOSTNAMES`. Replace both example URLs below with your actual values. [Vercel preview aliases](https://vercel.com/kb/guide/how-to-alias-a-preview-deployment-using-the-cli)

```bash
npx vercel@latest deploy
npx vercel@latest alias set https://YOUR-PREVIEW-DEPLOYMENT.vercel.app your-portfolio-preview.vercel.app
```

- On desktop and mobile, open the homepage, search or filter `/work`, open a project detail page, play the featured demo, and open the résumé PDF.
- From the preview alias, submit three messages from the same IP within ten minutes. Check the success card and your Outlook inbox, including Junk. Confirm that the fourth is blocked and the draft stays filled in. Use a fresh preview database or wait ten minutes if the IP already has recent test attempts.
- After the preview passes, confirm the Production variables and deploy the same reviewed commit. Visit the public URL, send one test message, and verify that `/robots.txt` and `/sitemap.xml` use the production domain. [Vercel production deployment](https://vercel.com/docs/projects/deploy-from-cli)

```bash
npx vercel@latest deploy --prod
```

For automatic updates, connect the GitHub repository to this Vercel project. Under **Settings → Environments → Production → Branch Tracking**, select `master`. Push future changes from `feature`, test their Preview deployment, then merge into `master`. If you use Vercel's Git branch URL for contact testing, add its exact hostname to the preview widget and environment variable. If a later release breaks, use **Instant Rollback** once you have a previous production deployment. [Git deployments](https://vercel.com/docs/git) · [Generated branch URLs](https://vercel.com/docs/deployments/generated-urls) · [Instant Rollback](https://vercel.com/docs/instant-rollback)

### Test the form locally

1. Copy `.env.example` to `.env.local` if you do not already have it. Use a test Redis database and restart `npm run dev` after changing variables. Local development uses the loopback IP for the rate limit when no trusted proxy header is configured.
2. Use Cloudflare’s passing test site key `1x00000000000000000000AA` with the passing test secret `1x0000000000000000000000000000000AA`. Test keys work under local `npm run dev`, which accepts the dummy verification hostname. For a failure after clicking Send, keep that site key and use the already-redeemed test secret `3x0000000000000000000000000000000AA`. Confirm that a rejected token produces an inline message and starts a fresh check while preserving the draft. The message clears when the new check succeeds. Use the interactive test site key `3x00000000000000000000FF` with the passing secret to check the challenge on mobile. [Cloudflare test keys](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
3. To test delivery, use a Resend test setup and a recipient you control. With `CONTACT_FROM=onboarding@resend.dev`, Resend’s test sender requires the recipient to match the account email. Verify that the success card appears after acceptance and check the inbox separately. With a fresh test database and passing keys, send three submissions, then confirm a fourth from the same IP shows the rate-limit error. Test real hostname and action validation in a preview deployment with real Turnstile keys. [Resend test sender](https://resend.com/docs/knowledge-base/403-error-resend-dev-domain)

Cloudflare controls when its widget appears and handles verification retries and expiry. The form keeps Send message disabled until it receives a token and the fields are valid.

See [TASKS.md](TASKS.md) for verification status and pending content.
