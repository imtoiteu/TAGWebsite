# Deployment

The build is portable — it targets a standard Next.js server with no
platform-specific APIs. Three paths are documented below.

## Before any deploy

Work through [`PLACEHOLDERS.md`](PLACEHOLDERS.md) first. In particular:

```bash
NEXT_PUBLIC_SITE_URL=https://your-real-domain     # no trailing slash
NEXT_PUBLIC_ALLOW_INDEXING=true                   # PRODUCTION HOST ONLY
LEAD_HASH_SECRET=$(openssl rand -hex 32)

# Admin portal + enquiry storage. See docs/ADMIN.md.
DATABASE_URL=                                     # Neon POOLED connection string
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
ADMIN_BOOTSTRAP_EMAIL=you@your-domain             # claims the first owner, once
```

> `NEXT_PUBLIC_ALLOW_INDEXING` must be `true` **only** on the production host.
> Anywhere else `robots.txt` serves `Disallow: /`, which is what keeps a staging
> copy from competing with the real site in search results.

> `NEXT_PUBLIC_*` variables are inlined at **build** time. Setting
> `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` after a build has already run does nothing
> until you rebuild — the portal will report a missing key at runtime.

Apply the schema before the first real traffic:

```bash
npm run db:migrate
```

Verify locally first:

```bash
npm run build && npm start        # http://localhost:3000
npm test                          # unit + Playwright, desktop + mobile
```

---

## Option A — Vercel

Zero configuration; the framework is detected automatically.

```bash
npx vercel            # preview deploy
npx vercel --prod     # production
```

Set the environment variables in **Project → Settings → Environment Variables**.
Set `NEXT_PUBLIC_ALLOW_INDEXING=true` for the Production environment only, so
preview deployments stay unindexed.

Note that `LEAD_SINK=file` does **not** work here — the filesystem is ephemeral.
Use `console` and read enquiries from the runtime logs, or wire a real sink
(see below).

---

## Option B — Node server (VPS)

```bash
npm ci
npm run build
npm start                      # defaults to port 3000
```

Run it under a process manager and put a reverse proxy in front:

```
# systemd unit, abbreviated
[Service]
WorkingDirectory=/srv/tag-website
Environment=NODE_ENV=production
EnvironmentFile=/srv/tag-website/.env.production
ExecStart=/usr/bin/node node_modules/.bin/next start --port 3000
Restart=always
```

**The reverse proxy must overwrite `X-Forwarded-For`**, not append to a
client-supplied value. The enquiry endpoint derives the rate-limit key from that
header; if a client can set it, the rate limit is trivially bypassed.

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $remote_addr;   # overwrite, not append
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

TLS termination belongs at the proxy. The app sets HSTS with a two-year
`max-age` and `preload`, so **do not enable it until HTTPS is working** on the
apex and all subdomains.

---

## Option C — Docker

`output: 'standalone'` is opt-in, because it breaks `next start` — which is how
the build is normally run and verified locally.

```dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV BUILD_STANDALONE=true
# NEXT_PUBLIC_* are inlined at build time, so they must be present here.
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_ALLOW_INDEXING
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_ALLOW_INDEXING=$NEXT_PUBLIC_ALLOW_INDEXING
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -g 1001 -S nodejs && adduser -S nextjs -u 1001
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
```

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain \
             --build-arg NEXT_PUBLIC_ALLOW_INDEXING=true -t tag-website .
docker run -p 3000:3000 --env-file .env.production tag-website
```

`NEXT_PUBLIC_*` variables are **inlined at build time**. Changing them requires
a rebuild, not just a restart.

---

## Where enquiries go

This is the one thing that will silently under-deliver if you skip it.

| `LEAD_SINK` | Behaviour                                                                     |
| ----------- | ----------------------------------------------------------------------------- |
| `postgres`  | The `enquiries` table, which the admin portal reads. **Automatic whenever `DATABASE_URL` is set.** |
| `file`      | Appends JSON Lines to `LEAD_STORE_PATH`. Development fallback.                 |
| `console`   | One structured log line per enquiry. Last-resort fallback.                     |

**Leave `LEAD_SINK` unset.** With `DATABASE_URL` present the postgres sink is
chosen automatically, so a correctly provisioned deployment cannot accidentally
run on a weaker one. Set it only to deliberately override that.

Provision the database first — see [ADMIN.md](ADMIN.md) § Local setup — and run
`npm run db:migrate` against it before the first real traffic.

**If the sink throws**, the full payload is logged under `[lead][unsaved]` and
the request returns 500, so the visitor knows to retry and the enquiry is still
recoverable from the runtime logs. Alert on that marker; a burst of it means
enquiries are being lost at the moment of submission.

Adding email, Zalo or a CRM means implementing `LeadSink` in
`src/lib/leads/store.ts` and registering it in `getSink()`. Nothing else changes.

**After deploying, submit a real enquiry and confirm it appears in
`/admin/enquiries`** — not merely that the form said thank you.

---

## Rate limiting at scale

`src/lib/leads/rate-limit.ts` keeps counters in process memory, so the limit
applies **per instance**. On a single VPS or one container it works as intended.
On Vercel, or behind an autoscaler, the effective limit multiplies by the number
of running instances.

That is an acceptable trade for a contact form — combined with the honeypot it
stops casual abuse without adding infrastructure. If the endpoint is ever
targeted, swap the store for Redis or Vercel KV. The interface is narrow enough
that only that file changes.

---

## Post-deploy checklist

- [ ] `https://your-domain/robots.txt` — allows crawling (production only)
- [ ] `https://your-domain/sitemap.xml` — resolves, URLs use the real origin
- [ ] `https://your-domain/opengraph-image` — returns a PNG, 200 not 308
- [ ] `/vi/programs` 308-redirects to `/programs`
- [ ] Submit a real enquiry; confirm it appears in `/admin/enquiries`
- [ ] Check a share preview on Facebook and Zalo
- [ ] Submit the sitemap to Google Search Console
- [ ] Confirm HTTPS works everywhere before relying on the HSTS preload

Admin portal:

- [ ] `/admin` redirects to `/admin/sign-in` when signed out
- [ ] Sign in with `ADMIN_BOOTSTRAP_EMAIL`; confirm you land on the dashboard as
      **Chủ tài khoản**
- [ ] Invite the staff who will answer enquiries, and check they can sign in
- [ ] `curl -sI https://your-domain/admin | grep -ci content-security-policy`
      returns **1**, not 2 — two policies are enforced as their intersection and
      would break sign-in
- [ ] `https://your-domain/robots.txt` disallows `/admin`
- [ ] `/admin/enquiries/export` while signed out does **not** return a CSV
