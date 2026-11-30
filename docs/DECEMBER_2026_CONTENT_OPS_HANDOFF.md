# Content-Ops Technical Handoff Document · December 2026 Cadence & Playbook Launch

**Target Site:** https://swapnilughade.com/  
**Platform:** Next.js 16 (App Router) · TypeScript · Static Site Generation (SSG) with Date-Gated Dynamic Revalidation (`revalidate = 300`)  
**Timezone Baseline:** Asia/Kolkata (IST, UTC+05:30)

---

## 1. December 2026 Publishing Schedule

| # | Type | Title | Slug | Scheduled Datetime (IST) | Scheduled Datetime (UTC) | Canonical URL / Route |
|---|---|---|---|---|---|---|
| **01** | Essay 2 (Nov rollover) | The Advisory-Execution Compound | `advisory-execution-compound` | `2026-12-03T11:00:00+05:30` | `2026-12-03T05:30:00Z` | `https://swapnilughade.com/writing/advisory-execution-compound/` |
| **02** | Blog D (Nov rollover) | The Operating Band | `operating-band` | `2026-12-07T11:00:00+05:30` | `2026-12-07T05:30:00Z` | `https://swapnilughade.com/blog/operating-band/` (rewrites to `/writing/operating-band/`) |
| **03** | Playbook Package | The Founder-Author Playbook (Landing Page + PDF + Companion Essay) | `founder-author` / `the-founder-author-playbook` | `2026-12-10T08:30:00+05:30` | `2026-12-10T03:00:00Z` | `https://swapnilughade.com/playbooks/founder-author/` & `https://swapnilughade.com/writing/the-founder-author-playbook/` |
| **04** | Essay 1 (Dec) | Eight months with Two Algorithms, One Strategy | `two-algorithms-eight-month-review` | `2026-12-14T08:30:00+05:30` | `2026-12-14T03:00:00Z` | `https://swapnilughade.com/writing/two-algorithms-eight-month-review/` |
| **05** | Blog (Dec) | The Quarterly Review Framework | `quarterly-review-framework` | `2026-12-17T08:30:00+05:30` | `2026-12-17T03:00:00Z` | `https://swapnilughade.com/blog/quarterly-review-framework/` (rewrites to `/writing/quarterly-review-framework/`) |
| **06** | Essay 3 (Dec) | Three decisions that aged well: a year inside MagicWorks IT Solutions Pvt. Ltd. | `three-decisions-that-aged-well-2026` | `2026-12-21T08:30:00+05:30` | `2026-12-21T03:00:00Z` | `https://swapnilughade.com/writing/three-decisions-that-aged-well-2026/` |

---

## 2. Playbook Launch Architecture (10 December 2026 @ 08:30 AM IST)

1. **Private PDF Asset Storage:**
   - Stored in `src/assets/playbooks/founder-author-playbook.pdf` (outside `public/`) so the PDF cannot be accessed directly prior to launch.
2. **Date-Gated Endpoints:**
   - `src/app/playbooks/founder-author/page.tsx`: Returns `404` (`notFound()`) until `2026-12-10T08:30:00+05:30`.
   - `src/app/playbooks/page.tsx`: Lists published playbooks (`notFound()` while none are live).
   - `src/app/api/playbooks/founder-author/subscribe/route.ts`: Returns `404` before launch; post-launch validates inputs, runs Turnstile + rate limiting + spam heuristics, records subscriber in `newsletter_subscribers` (`source: 'playbook:founder-author'`), and dispatches immediate PDF email delivery + direct download URL.
   - `src/app/api/playbooks/founder-author/download/route.ts`: Returns `404` before launch; streams `The-Founder-Author-Playbook-v1.0.pdf` after launch.
3. **Dynamic Sitemap, RSS & Cron:**
   - `src/app/sitemap.ts` includes `/playbooks`, `/playbooks/founder-author`, and all published articles dynamically (`revalidate = 300`).
   - `src/app/rss.xml/route.ts` uses `getArticlePublishTimestamp` for accurate `pubDate` timestamps.
   - `.github/workflows/scheduled-publish.yml` triggers at both `03:00 UTC` (`08:30 IST`) and `05:30 UTC` (`11:00 IST`) on Mondays and Thursdays.
