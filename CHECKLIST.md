# Post-Launch Checklist

Work through this list after deploying to production. Each item links to where the action is taken.

---

## Week 1 — Technical foundation

- [ ] **Google Search Console** — verify site ownership via DNS TXT record
  - Go to [search.google.com/search-console](https://search.google.com/search-console)
  - Add property → choose "Domain" → copy the TXT record
  - Add the TXT record in your domain registrar's DNS settings
  - Click "Verify"

- [ ] **Submit sitemap** — after verification, go to *Sitemaps* in Search Console and submit:
  ```
  https://yoursite.com/sitemap.xml
  ```

- [ ] **Google Analytics 4** — set up a GA4 property, add the Measurement ID (`G-XXXX`) to Vercel environment variables, redeploy

- [ ] **Verify robots.txt** — visit `https://yoursite.com/robots.txt` and confirm it shows your sitemap URL

- [ ] **Test OG image** — paste your URL into [opengraph.xyz](https://opengraph.xyz) and check the 1200×630 preview renders correctly

- [ ] **Mobile testing** — test all 5 calculators on:
  - [ ] Mobile Safari (iPhone)
  - [ ] Chrome on Android
  - [ ] Firefox mobile

- [ ] **Lighthouse audit** — in Chrome DevTools → Lighthouse → run on the homepage. Targets:
  - Performance: **90+**
  - SEO: **100**
  - Accessibility: **90+**
  - Best Practices: **90+**

---

## Week 2 — Monetization setup

- [ ] **Apply for Google AdSense** at [adsense.google.com](https://adsense.google.com)
  - Requires real traffic (aim for 20+ organic visits before applying)
  - Approval takes 1–14 days; Google reviews the site manually
  - Once approved, get your Publisher ID (`ca-pub-XXXX`) and ad unit slot IDs
  - Replace placeholder `slot` props in each `<AdBanner>` component

- [ ] **Replace AdBanner slots** — update the slot IDs in each calculator file once AdSense approves:
  | File | Current slot |
  |---|---|
  | BasicPercentage.tsx | `1234567890` |
  | DiscountCalculator.tsx | `9876543210` |
  | TipTaxCalculator.tsx | `1122334455` |
  | GradeCalculator.tsx | `5544332211` |
  | MarkupCalculator.tsx | `6677889900` |
  | page.tsx (hero) | `hero-leaderboard` |
  | page.tsx (between) | `between-1` through `between-4` |

---

## Month 1 — Initial traffic

- [ ] **Post on Reddit** — share in relevant subreddits (check rules first):
  - r/personalfinance — tip/discount calculators
  - r/teachers — grade calculator
  - r/smallbusiness — markup/margin calculator
  - r/webdev — as a project showcase

- [ ] **Share on Twitter/X** — post with relevant hashtags: `#calculator #math #tools`

- [ ] **Submit to free directories**:
  - [ ] [alternativeto.net](https://alternativeto.net) — add as alternative to Wolfram Alpha
  - [ ] [toolbox.com](https://toolbox.com)
  - [ ] [free-online-calculator.net](https://free-online-calculator.net) (submit tool)
  - [ ] [calculatorsoup.com](https://calculatorsoup.com) is a competitor — study their pages

- [ ] **Answer questions on Quora** with your calculator as a resource — search "how to calculate percentage off"

---

## Month 2–3 — SEO content

- [ ] **Write 3 blog posts** targeting long-tail keywords:
  - "How to calculate percent off a price" (high commercial intent)
  - "How to calculate tip at a restaurant" (local + mobile searches)
  - "How to calculate GPA from percentage" (student traffic)

- [ ] **Internal linking** — update FAQ answers in `page.tsx` to link to blog posts once published

- [ ] **Structured data testing** — paste your URL into [schema.org validator](https://validator.schema.org) and confirm FAQPage + WebApplication schemas parse correctly

- [ ] **Core Web Vitals** — check in Search Console → *Experience* → *Core Web Vitals* after 28 days of traffic

---

## Month 6+ — Scale

- [ ] **"Embed this calculator"** — add an iframe embed code snippet below each calculator so other sites can embed them (drives backlinks)

- [ ] **API access** — once traffic is established, add a simple `/api/calculate` endpoint and sell API access ($9/month) via Stripe

- [ ] **Email capture** — add a "Get a weekly math tip" email signup (Mailchimp free tier) to build an audience

- [ ] **Affiliate links** — relevant tools to affiliate: financial calculators apps, Wolfram Alpha Pro, math tutoring platforms

---

## Milestone tracker

| Milestone | Target | Status |
|---|---|---|
| Site live on custom domain | Week 1 | ☐ |
| AdSense approved | Week 2–3 | ☐ |
| 100 daily visitors | Month 2 | ☐ |
| Search Console shows impressions | Month 1–2 | ☐ |
| First AdSense dollar | Month 2–3 | ☐ |
| 1,000 daily visitors | Month 6 | ☐ |
| $30/month AdSense revenue | Month 6–8 | ☐ |
| $100/month AdSense revenue | Month 12+ | ☐ |
