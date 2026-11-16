import { ARTICLES, isArticlePublished, getPublishedArticles } from '../src/lib/content-data.ts';

function runSchedulingTests() {
  console.log('--- RUNNING DATE-GATING & SCHEDULING UNIT TESTS ---\n');

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`✓ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${testName}`);
      failed++;
    }
  }

  // Test 1: October article baseline
  const octSlug = 'three-questions-before-every-ad-account-audit';
  const octArticle = ARTICLES.find((a) => a.slug === octSlug)!;
  const octBeforeMs = new Date('2026-09-29T12:00:00+05:30').getTime();
  const octAtMs = new Date('2026-10-05T09:00:00+05:30').getTime();
  assert(!isArticlePublished(octArticle, octBeforeMs), `October article before go-live is unpublished`);
  assert(isArticlePublished(octArticle, octAtMs), `October article at go-live (09:00 IST) is published`);

  // Test 2: November Piece 1 (four-role-identity) @ 2026-11-16T11:00:00+05:30
  const p1Slug = 'four-role-identity';
  const p1 = ARTICLES.find((a) => a.slug === p1Slug)!;
  assert(!!p1, `Piece 1 '${p1Slug}' exists`);
  const p1BeforeMs = new Date('2026-11-16T10:59:59+05:30').getTime();
  const p1AtMs = new Date('2026-11-16T11:00:00+05:30').getTime();
  const p1AfterMs = new Date('2026-11-16T11:05:00+05:30').getTime();

  assert(!isArticlePublished(p1, p1BeforeMs), `Piece 1 before 11:00 IST is NOT published`);
  assert(isArticlePublished(p1, p1AtMs), `Piece 1 at 11:00 IST IS published`);
  assert(isArticlePublished(p1, p1AfterMs), `Piece 1 after 11:00 IST IS published`);

  // Test 3: November Piece 2 (aeo-audit) @ 2026-11-19T11:00:00+05:30
  const p2Slug = 'aeo-audit';
  const p2 = ARTICLES.find((a) => a.slug === p2Slug)!;
  assert(!!p2, `Piece 2 '${p2Slug}' exists`);
  const p2BeforeMs = new Date('2026-11-19T10:59:00+05:30').getTime();
  const p2AtMs = new Date('2026-11-19T11:00:00+05:30').getTime();
  assert(!isArticlePublished(p2, p2BeforeMs), `Piece 2 before 11:00 IST is NOT published`);
  assert(isArticlePublished(p2, p2AtMs), `Piece 2 at 11:00 IST IS published`);

  // Test 4: All 7 November-December articles check
  const novSchedule = [
    { slug: 'four-role-identity', date: '2026-11-16', time: '11:00:00+05:30' },
    { slug: 'aeo-audit', date: '2026-11-19', time: '11:00:00+05:30' },
    { slug: 'services-to-products-compound', date: '2026-11-23', time: '11:00:00+05:30' },
    { slug: 'human-machine-compound', date: '2026-11-26', time: '11:00:00+05:30' },
    { slug: 'attribution-honesty-framework', date: '2026-11-30', time: '11:00:00+05:30' },
    { slug: 'advisory-execution-compound', date: '2026-12-03', time: '11:00:00+05:30' },
    { slug: 'operating-band', date: '2026-12-07', time: '11:00:00+05:30' },
  ];

  for (const item of novSchedule) {
    const art = ARTICLES.find((a) => a.slug === item.slug);
    assert(!!art, `Scheduled article '${item.slug}' exists in content repository`);
    assert(art?.publishDate === item.date, `Article '${item.slug}' has correct date ${item.date}`);
    const beforeMs = new Date(`${item.date}T10:59:00+05:30`).getTime();
    assert(!isArticlePublished(art!, beforeMs), `Article '${item.slug}' is hidden before its 11:00 IST go-live time`);
    const atMs = new Date(`${item.date}T11:00:00+05:30`).getTime();
    assert(isArticlePublished(art!, atMs), `Article '${item.slug}' is live at 11:00 IST`);
  }

  console.log(`\nTEST RESULTS: ${passed} passed, ${failed} failed.\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

runSchedulingTests();
