import { ARTICLES, isArticlePublished, getPublishedArticles } from '../src/lib/content-data';
import { PLAYBOOKS, isPlaybookPublished, getPublishedPlaybooks } from '../src/lib/playbooks-data';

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

  // Test 3: All 7 November - early December articles @ 11:00 IST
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
    assert(!isArticlePublished(art!, beforeMs), `Article '${item.slug}' is hidden before 11:00 IST`);
    const atMs = new Date(`${item.date}T${item.time}`).getTime();
    assert(isArticlePublished(art!, atMs), `Article '${item.slug}' is live at 11:00 IST`);
  }

  // Test 4: All 4 December 10-21 articles @ 08:30 IST
  const decSchedule = [
    { slug: 'the-founder-author-playbook', date: '2026-12-10', time: '08:30:00+05:30' },
    { slug: 'two-algorithms-eight-month-review', date: '2026-12-14', time: '08:30:00+05:30' },
    { slug: 'quarterly-review-framework', date: '2026-12-17', time: '08:30:00+05:30' },
    { slug: 'three-decisions-that-aged-well-2026', date: '2026-12-21', time: '08:30:00+05:30' },
  ];

  for (const item of decSchedule) {
    const art = ARTICLES.find((a) => a.slug === item.slug);
    assert(!!art, `December article '${item.slug}' exists in content repository`);
    assert(art?.publishDate === item.date, `Article '${item.slug}' has correct date ${item.date}`);
    const beforeMs = new Date(`${item.date}T08:29:59+05:30`).getTime();
    assert(!isArticlePublished(art!, beforeMs), `Article '${item.slug}' is hidden before 08:30 IST`);
    const atMs = new Date(`${item.date}T${item.time}`).getTime();
    assert(isArticlePublished(art!, atMs), `Article '${item.slug}' is live at 08:30 IST`);
  }

  // Test 5: Founder-Author Playbook landing page & PDF date-gating @ 2026-12-10T08:30:00+05:30
  const playbook = PLAYBOOKS.find((p) => p.slug === 'founder-author');
  assert(!!playbook, `Playbook 'founder-author' exists`);
  const pbBeforeMs = new Date('2026-12-10T08:29:59+05:30').getTime();
  const pbAtMs = new Date('2026-12-10T08:30:00+05:30').getTime();
  assert(!isPlaybookPublished(playbook!, pbBeforeMs), `Playbook is hidden before 2026-12-10 08:30 IST`);
  assert(isPlaybookPublished(playbook!, pbAtMs), `Playbook is live at 2026-12-10 08:30 IST`);

  // Test 6: Zero-leakage check for 2026-11-30T12:36:00+05:30
  const nov30Ms = new Date('2026-11-30T12:36:00+05:30').getTime();
  const liveNov30Slugs = new Set(getPublishedArticles(nov30Ms).map((a) => a.slug));
  assert(liveNov30Slugs.has('attribution-honesty-framework'), `Nov 30 11:00 IST piece is live at Nov 30 12:36 IST`);
  assert(!liveNov30Slugs.has('advisory-execution-compound'), `Dec 3 piece is NOT leaked on Nov 30`);
  assert(!liveNov30Slugs.has('operating-band'), `Dec 7 piece is NOT leaked on Nov 30`);
  assert(!liveNov30Slugs.has('the-founder-author-playbook'), `Dec 10 essay is NOT leaked on Nov 30`);
  assert(!liveNov30Slugs.has('two-algorithms-eight-month-review'), `Dec 14 essay is NOT leaked on Nov 30`);
  assert(!liveNov30Slugs.has('quarterly-review-framework'), `Dec 17 blog is NOT leaked on Nov 30`);
  assert(!liveNov30Slugs.has('three-decisions-that-aged-well-2026'), `Dec 21 essay is NOT leaked on Nov 30`);
  assert(getPublishedPlaybooks(nov30Ms).length === 0, `No playbooks are leaked on Nov 30`);

  console.log(`\nTEST RESULTS: ${passed} passed, ${failed} failed.\n`);
  if (failed > 0) {
    process.exit(1);
  }
}

runSchedulingTests();
