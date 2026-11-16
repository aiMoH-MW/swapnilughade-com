# Content-Ops Technical Handoff Document · November–December 2026 Cadence
**Target Site:** https://swapnilughade.com/  
**Platform:** Next.js 16 (App Router) · TypeScript · Static Site Generation (SSG) with Date-Gated Dynamic Revalidation (`revalidate = 300`)  
**Timezone Baseline:** Asia/Kolkata (IST, UTC+05:30) · Default Go-Live Time: `11:00:00+05:30` (`05:30:00 UTC`)

---

## 1. Master Publishing Schedule (Revised)

| # | Type | Title | Slug | Scheduled Datetime (IST) | Scheduled Datetime (UTC) | Canonical URL / Route | Status |
|---|---|---|---|---|---|---|---|
| **01** | Essay 1 | The four-role identity: founder, operator, investor, author | `four-role-identity` | `2026-11-16T11:00:00+05:30` | `2026-11-16T05:30:00Z` | `https://swapnilughade.com/writing/four-role-identity/` | **Live Today (16 Nov)** |
| **02** | Blog A | The AEO Audit: what to check before your content gets cited by AI search | `aeo-audit` | `2026-11-19T11:00:00+05:30` | `2026-11-19T05:30:00Z` | `https://swapnilughade.com/blog/aeo-audit/` | Scheduled (Draft) |
| **03** | Blog 1 | The Services-to-Products Compound | `services-to-products-compound` | `2026-11-23T11:00:00+05:30` | `2026-11-23T05:30:00Z` | `https://swapnilughade.com/blog/services-to-products-compound/` | Scheduled (Draft) |
| **04** | Blog B | The Human-Machine Compound | `human-machine-compound` | `2026-11-26T11:00:00+05:30` | `2026-11-26T05:30:00Z` | `https://swapnilughade.com/blog/human-machine-compound/` | Scheduled (Draft) |
| **05** | Blog C | The Attribution Honesty Framework | `attribution-honesty-framework` | `2026-11-30T11:00:00+05:30` | `2026-11-30T05:30:00Z` | `https://swapnilughade.com/blog/attribution-honesty-framework/` | Scheduled (Draft) |
| **06** | Essay 2 | The Advisory-Execution Compound | `advisory-execution-compound` | `2026-12-03T11:00:00+05:30` | `2026-12-03T05:30:00Z` | `https://swapnilughade.com/writing/advisory-execution-compound/` | Scheduled (Draft) |
| **07** | Blog D | The Operating Band | `operating-band` | `2026-12-07T11:00:00+05:30` | `2026-12-07T05:30:00Z` | `https://swapnilughade.com/blog/operating-band/` | Scheduled (Draft) |
| **08** | Playbook | Founder-Author Playbook | `founder-author-playbook` | `2026-12-10T11:00:00+05:30` | `2026-12-10T05:30:00Z` | `https://swapnilughade.com/writing/founder-author-playbook/` | Planned (Text deferred) |

---

## 2. Architectural Updates

1. **Date-Gating at 11:00 AM IST:**
   `isArticlePublished` in `src/lib/content-data.ts` now inspects `article.publishTime` (or defaults to `11:00:00+05:30` for November/December 2026 articles, preserving `09:00:00+05:30` for October articles).
2. **Next.js URL Rewrites for `/blog/`:**
   Configured in `next.config.ts`:
   - `/blog/:slug` rewrites to `/writing/:slug`
   - `/blog` rewrites to `/writing`
   This guarantees that both canonical URLs (`/blog/...` and `/writing/...`) resolve without 404s.
3. **Pillar Resolution:**
   Added `'two-into-one'` to `PILLAR_MAP` in `src/app/writing/pillar/[pillar]/page.tsx` ensuring category bylines for "Two into One" resolve cleanly without 404 errors.
4. **Master Markdown Document:**
   Updated in `docs/Writing-november-content.md` with revised publish dates, `publish_time: "11:00 IST"`, ISO timestamps in JSON-LD schemas, in-text references, and transition links.
