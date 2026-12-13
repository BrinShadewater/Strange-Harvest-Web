# Strange Harvest Web 🎬

![Licence](https://img.shields.io/badge/licence-all%20rights%20reserved-lightgrey?style=flat-square) ![Live](https://img.shields.io/badge/live-strangeharvestmovie.com-brightgreen?style=flat-square) ![Shadewater Labs](https://img.shields.io/badge/Shadewater%20Labs-%E2%9A%97%EF%B8%8F-6b4fa2?style=flat-square)

Official website for **Strange Harvest**, the 2025 horror mockumentary feature.

[Where to watch](https://strangeharvestmovie.com/#watch) · [Español](https://strangeharvestmovie.com/es) · [Press kit](https://strangeharvestmovie.com/press.html) · [Behind the scenes](https://strangeharvestmovie.com/bts.html) · [Trailer transcript](https://strangeharvestmovie.com/transcript.html)

## Where can I watch it?

I was a producer and the 1st AD on *Strange Harvest*. I also built the site. After release, the answer to the question above depended on where the person asking it lived.

Take two viewers reading the [Spanish edition](https://strangeharvestmovie.com/es#watch). One is in Canada and the other is in the US. They should get the same language and different viewing links.

- [The server](src/services/geoServer.ts) reads the country from the hosting platform when it can. That lets the page arrive with the right links already in place.
- [The country filters](src/services/geolocation.ts) keep the Canadian Paramount+ link out of the US list and the US Hulu link out of the Canadian one.
- [Movie metadata](src/services/geoServer.ts) uses the same [catalogue](src/components/sitecopy.ts) as Watch. The Apple TV link points to the US store. When the country is unknown, the page makes no local offer in its structured data.
- [The Watch section](src/components/Watch.tsx) still works when the country is unknown. It shows international options and a note about availability while the browser tries to identify the region.

For a screening write-up, the [press kit](https://strangeharvestmovie.com/press.html) and [trailer transcript](https://strangeharvestmovie.com/transcript.html) are available in their own right. You don’t have to start the trailer to find either one.

## 🎞️ What This Site Does

- Presents the official film identity, synopsis, trailers, cast, crew, and watch paths.
- Maintains press, review, behind-the-scenes, and platform assets.
- Serves English and Spanish public pages from two route groups, `(en)` and `(es)`.
- Uses the country in the request headers to choose viewing links during server rendering. If the country is unknown, the page shows international options while the browser checks the region.
- Loads merch from the Shopify Storefront API, deferred until the visitor nears the merch section, with card images resized by the CDN rather than served at full size.
- Handles cookie consent, Vercel Analytics, and Speed Insights.
- Regenerates `sitemap.xml` and `video-sitemap.xml` during the build. The robots rules live in `src/app/robots.ts`.
- Keeps a large library of optimized posters, stills, icons, and social/watch assets, with responsive variants for the BTS gallery.

## 🧰 Stack

- Next.js 16 (App Router)
- React 19
- TypeScript
- Vercel Analytics and Speed Insights
- Vercel deployment

## 🚦 Repository Status

Vercel serves the production site. [The request hook](src/proxy.ts) runs on the English and Spanish homepages. The press kit, gallery and transcript are standalone HTML pages.

## ⚙️ Local Development

Use Node.js 22.12 or later in the 22.x line.

```shell
npm ci
npm run dev
```

Production build:

```shell
npm run build
```

Start a built app:

```shell
npm run start
```

Use `npm run build` so `prebuild` syncs the CSS and regenerates both sitemaps before Next.js starts.

## 🗺️ Project Map

```text
src/app/(en)/        English layout and home page
src/app/(es)/es/     Spanish home page and layout
src/app/api/geo/     Route handler for country lookup from platform headers
src/app/robots.ts    Robots rules
src/proxy.ts         Request hook — assigns the A/B theme cookie on / and /es
src/components/      Film-site sections and shared UI; sitecopy.ts holds the copy
src/services/        Shopify, geolocation (client), geoServer (server), poster variants
scripts/             Sitemap generation, CSS sync, BTS image variants
public/              Static pages, sitemaps, llms.txt, icons, manifest
public/images/       Posters, stills, press, review, watch, and social assets
```

## 🔦 Key Surfaces

- `src/components/sitecopy.ts` keeps major site copy centralized.
- `src/components/Watch.tsx` and `src/components/Merch.tsx` are the conversion paths.
- When the server has no country, [Watch](src/components/Watch.tsx) calls [detectRegion](src/services/geolocation.ts). It checks the browser cache, then [`/api/geo`](src/app/api/geo/route.ts), then an IP geolocation service. If none returns a country, international options stay on screen.
- After a page structure change, run `npm run sitemaps` and commit any changes to the [generated sitemaps](scripts/generate-sitemaps.mjs). Update `public/image-sitemap.xml` by hand.
- `src/app/robots.ts` affects search visibility.
- `next.config.ts` carries the Content Security Policy and security headers.
- `public/press.html`, `public/privacy.html`, `public/bts.html`, and `public/transcript.html` are standalone static pages.

## 📚 Documentation

- `docs/PROJECT-BRIEF.md`
- `docs/MAINTENANCE.md`
- `PRODUCT.md` and `DESIGN.md`
- `DEPLOYMENT-CHECKLIST.md`
- `ANALYTICS-SETUP.md`
- `GEOLOCATION-IMPLEMENTATION.md` and `GEOLOCATION-QUICK-REFERENCE.md` describe the earlier Netlify setup. See the Watch section above for current behaviour.
- `COOKIE-CONSENT-COMPLETE.md`, `COOKIE-CONSENT-IMPLEMENTATION.md`, `COOKIE-CONSENT-UI-REFERENCE.md`
- `SITE-AUDIT.md` and the dated `ACTION-PLAN-*.md` files — the SEO audits and what was done about them

## 🕯️ Working Style

The site should feel like an official film destination, not a generic template. Keep copy precise, keep metadata current, and treat images as part of the storytelling system.

## ✅ Review Checklist

- Match [CI](.github/workflows/ci.yml) before shipping. Run `npm run check:css`, `npm run check:deploy`, `npm run lint`, `npm run check:images`, `npm run build` and `npm run check:watch` in order. The last check reads the built English and Spanish HTML for the US, Canada, Spain and a request without a country header.
- Changed pages have been viewed locally, in both languages if the copy changed.
- Watch, merch, press, and regional-availability changes include a source or reason.
- Metadata changes include title, description, OG/Twitter, sitemap, and canonical implications where relevant.
- New image assets are optimized, named descriptively, and have responsive variants where the gallery expects them.

## 📝 Release Notes

Use `CHANGELOG.md` for notable public-facing changes, metadata updates, deployment changes, and content additions.

---

## 📄 Licence

All rights reserved. This repository is public so the work can be read and referenced, not relicensed. The code, copy, and film and creative assets remain © Brin Shadewater / Shadewater Labs. If you want to use something here, ask.
