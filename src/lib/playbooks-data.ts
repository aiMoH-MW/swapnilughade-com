export interface PlaybookData {
  slug: string;
  eyebrow: string;
  title: string;
  titleEm?: string;
  subtitle: string;
  lead: string;
  version: string;
  publishDate: string; // ISO format: YYYY-MM-DD
  publishTime: string; // e.g. "08:30 IST"
  publishedAt: string; // Display format: "10 December 2026"
  canonicalUrl: string;
  companionArticleSlug: string;
  pdfFileName: string;
  pdfDownloadFilename: string;
  metaTitle: string;
  metaDescription: string;
  jsonLd: Record<string, unknown>;
}

export const PLAYBOOKS: PlaybookData[] = [
  {
    slug: 'founder-author',
    eyebrow: 'Playbook · December 2026 · v1.0',
    title: 'The Founder-Author Playbook',
    titleEm: 'Playbook',
    subtitle: '90 days from manuscript to credible author positioning',
    lead: 'Most writing advice for operators treats the book as the output. The book is not the output. The book is the input to a positioning sequence that lasts about three months and produces the author identity the book was supposed to produce in the first place. This playbook is that sequence, written for operators by an operator who has run it twice in 2026.',
    version: 'v1.0',
    publishDate: '2026-12-10',
    publishTime: '08:30 IST',
    publishedAt: '10 December 2026',
    canonicalUrl: 'https://swapnilughade.com/playbooks/founder-author/',
    companionArticleSlug: 'the-founder-author-playbook',
    pdfFileName: 'founder-author-playbook.pdf',
    pdfDownloadFilename: 'The-Founder-Author-Playbook-v1.0.pdf',
    metaTitle: 'The Founder-Author Playbook | 90 Days Manuscript to Credible Positioning · Swapnil Ughade',
    metaDescription: 'A 90-day rollout from manuscript to credible author positioning. Free download. Written for operators who have a book in them.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'HowTo',
          '@id': 'https://swapnilughade.com/playbooks/founder-author/#howto',
          name: 'The Founder-Author Playbook: 90 days from manuscript to credible author positioning',
          description: 'A 90-day rollout for operators publishing their first or second book. Thirteen weeks, three parts, five templates, one decision rule.',
          totalTime: 'P90D',
          step: [
            {
              '@type': 'HowToStep',
              name: 'Part One: Manuscript to Publishable',
              text: 'Weeks 1 to 4. Thesis test, chapter architecture, writing sprint, pre-publishing decisions.',
            },
            {
              '@type': 'HowToStep',
              name: 'Part Two: Publishing and Launch',
              text: 'Weeks 5 to 8. Publishing route decision, book metadata, launch week sequence, first ten days.',
            },
            {
              '@type': 'HowToStep',
              name: 'Part Three: Positioning and Compounding',
              text: 'Weeks 9 to 13. Author entity resolution, speaking pipeline, LinkedIn seeding, podcast pitch system, Day 90 review.',
            },
          ],
          author: { '@id': 'https://swapnilughade.com/#person' },
        },
        {
          '@type': 'CreativeWork',
          '@id': 'https://swapnilughade.com/playbooks/founder-author/#creativework',
          name: 'The Founder-Author Playbook',
          author: { '@id': 'https://swapnilughade.com/#person' },
          datePublished: '2026-12-10T08:30:00+05:30',
          inLanguage: 'en-IN',
          genre: 'Business playbook',
          isAccessibleForFree: true,
          learningResourceType: 'Playbook',
        },
        {
          '@type': 'Person',
          '@id': 'https://swapnilughade.com/#person',
          name: 'Swapnil Ughade',
          jobTitle: 'Founder and Managing Director',
          worksFor: {
            '@type': 'Organization',
            '@id': 'https://magicworksitsolutions.com/#organization',
            name: 'MagicWorks IT Solutions Pvt. Ltd.',
            url: 'https://magicworksitsolutions.com',
          },
          url: 'https://swapnilughade.com',
          sameAs: [
            'https://www.linkedin.com/in/swapnilughade',
            'https://www.amazon.in/stores/Swapnil-Ughade/author',
          ],
        },
      ],
    },
  },
];

export function getPlaybookPublishTimestamp(playbook: PlaybookData): number {
  let timeStr = '08:30:00+05:30';
  if (playbook.publishTime) {
    if (playbook.publishTime.includes('+') || playbook.publishTime.includes('Z')) {
      timeStr = playbook.publishTime;
    } else if (playbook.publishTime.includes('IST')) {
      const match = playbook.publishTime.match(/(\d{1,2}):(\d{2})/);
      if (match) {
        const hh = match[1].padStart(2, '0');
        const mm = match[2];
        timeStr = `${hh}:${mm}:00+05:30`;
      }
    }
  }
  return new Date(`${playbook.publishDate}T${timeStr}`).getTime();
}

export function isPlaybookPublished(playbook: PlaybookData, nowMs: number = Date.now()): boolean {
  if (!playbook.publishDate) return true;
  return nowMs >= getPlaybookPublishTimestamp(playbook);
}

export function getPublishedPlaybooks(nowMs: number = Date.now()): PlaybookData[] {
  return PLAYBOOKS.filter((pb) => isPlaybookPublished(pb, nowMs));
}

export function getPlaybookBySlug(slug: string): PlaybookData | undefined {
  return PLAYBOOKS.find((pb) => pb.slug === slug);
}
