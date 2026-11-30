import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { getPlaybookBySlug, isPlaybookPublished } from '@/lib/playbooks-data';

export async function GET() {
  const playbook = getPlaybookBySlug('founder-author');

  if (!playbook || !isPlaybookPublished(playbook)) {
    return NextResponse.json({ error: 'Playbook not found' }, { status: 404 });
  }

  const pdfFilePath = path.join(process.cwd(), 'src', 'assets', 'playbooks', playbook.pdfFileName);
  if (!fs.existsSync(pdfFilePath)) {
    return NextResponse.json({ error: 'Playbook file unavailable' }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(pdfFilePath);

  return new NextResponse(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${playbook.pdfDownloadFilename}"`,
      'Content-Length': fileBuffer.length.toString(),
      'Cache-Control': 'public, max-age=300',
    },
  });
}
