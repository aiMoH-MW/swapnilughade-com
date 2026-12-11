import { NextRequest, NextResponse, after } from 'next/server';
import fs from 'fs';
import path from 'path';
import { sendEmail, getAdminNotificationEmail } from '@/lib/email';
import { addNewsletterSubscriber } from '@/lib/store';
import { getPlaybookBySlug, isPlaybookPublished } from '@/lib/playbooks-data';
import {
  playbookSubscribeSchema,
  verifyTurnstileToken,
  normalizeEmail,
  isDisposableEmail,
  hasExcessiveDots,
  isGibberishName,
  isValidTimeDelta,
  checkRateLimit,
  extractClientIp,
} from '@/lib/security/validation';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendPlaybookEmails(
  name: string,
  email: string,
  company: string,
  pdfFilePath: string,
  pdfFilename: string
) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeCompany = escapeHtml(company || 'Not provided');

  let pdfBuffer: Buffer | undefined;
  try {
    if (fs.existsSync(pdfFilePath)) {
      pdfBuffer = fs.readFileSync(pdfFilePath);
    }
  } catch (err) {
    console.warn('[Playbook] Could not read PDF for email attachment:', err);
  }

  // 1. Admin Notification
  try {
    await sendEmail({
      to: getAdminNotificationEmail(),
      replyTo: email,
      subject: `[swapnilughade.com] Playbook Download: ${name}`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1F1420; max-width: 600px; padding: 24px; border: 1px solid #D9D0BE; background: #FAF7F2; border-radius: 6px;">
          <div style="border-bottom: 2px solid #C89B3C; padding-bottom: 12px; margin-bottom: 20px;">
            <h2 style="color: #4B1F8C; margin: 0; font-size: 20px;">New Playbook Download</h2>
            <p style="color: #7C6E68; font-size: 13px; margin: 4px 0 0;">The Founder-Author Playbook · swapnilughade.com</p>
          </div>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; color: #7C6E68; width: 120px;"><strong>Name:</strong></td>
              <td style="padding: 8px 0; color: #1F1420; font-weight: 600;">${safeName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #7C6E68;"><strong>Email:</strong></td>
              <td style="padding: 8px 0; color: #1F1420;"><a href="mailto:${safeEmail}" style="color: #4B1F8C; font-weight: 600;">${safeEmail}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #7C6E68;"><strong>Company:</strong></td>
              <td style="padding: 8px 0; color: #1F1420;">${safeCompany}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #7C6E68;"><strong>Timestamp:</strong></td>
              <td style="padding: 8px 0; color: #1F1420;">${new Date().toISOString()}</td>
            </tr>
          </table>
        </div>
      `,
    });
  } catch (mailErr) {
    console.warn('[Playbook] Admin notification skipped:', mailErr);
  }

  // 2. Immediate Playbook Delivery to Subscriber
  try {
    await sendEmail({
      to: email,
      subject: 'Your copy of The Founder-Author Playbook (PDF)',
      html: `
        <div style="font-family: Georgia, serif; color: #1F1420; max-width: 600px; margin: 0 auto; padding: 28px; background: #F5EFE3; border: 1px solid #D9D0BE;">
          <div style="font-family: monospace; font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: #C89B3C; margin-bottom: 12px;">
            Playbook · Volume 01 · v1.0
          </div>
          <h2 style="font-size: 26px; color: #2E1065; margin: 0 0 16px;">The Founder-Author Playbook</h2>
          <p style="font-size: 16px; line-height: 1.65; margin-bottom: 16px;">
            Hi ${safeName},
          </p>
          <p style="font-size: 16px; line-height: 1.65; margin-bottom: 16px;">
            Thank you for downloading <em>The Founder-Author Playbook</em> — 90 days from manuscript to credible author positioning. Your PDF copy is attached to this email, and you can also download it directly below:
          </p>
          <p style="margin: 24px 0;">
            <a href="https://swapnilughade.com/api/playbooks/founder-author/download" style="display: inline-block; background: #2E1065; color: #F5EFE3; padding: 14px 28px; text-decoration: none; font-family: sans-serif; font-size: 13px; letter-spacing: 0.1em; text-transform: uppercase;">
              Download Playbook PDF →
            </a>
          </p>
          <p style="font-size: 15px; line-height: 1.6; color: #1F1420; margin-bottom: 16px;">
            I wrote this playbook because I wish I had been handed a version of it in April 2026, before <em>Two Algorithms, One Strategy</em> published. Read the whole thing in one sitting first, then run it as a thirteen-week sequence.
          </p>
          <p style="font-size: 14px; color: #7C6E68; margin-top: 24px; border-top: 1px solid #D9D0BE; padding-top: 16px;">
            No drip sequence. No follow-up upsell. Reply to this email if you have a question.<br/><br/>
            <strong>Swapnil Ughade</strong><br/>
            Founder &amp; Managing Director, MagicWorks IT Solutions Pvt. Ltd. · Pune, India
          </p>
        </div>
      `,
      attachments: pdfBuffer
        ? [
            {
              filename: pdfFilename,
              content: pdfBuffer,
              contentType: 'application/pdf',
            },
          ]
        : undefined,
    });
  } catch (mailErr) {
    console.warn('[Playbook] Subscriber delivery email skipped:', mailErr);
  }
}

export async function POST(req: NextRequest) {
  try {
    const playbook = getPlaybookBySlug('founder-author');
    if (!playbook || !isPlaybookPublished(playbook)) {
      return NextResponse.json({ error: 'Playbook not found' }, { status: 404 });
    }

    const clientIp = extractClientIp(req.headers);
    let payload: Record<string, unknown> = {};

    const contentType = req.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      payload = await req.json();
    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const formData = await req.formData();
      formData.forEach((value, key) => {
        payload[key] = value.toString();
      });
    }

    if (!payload.token && typeof payload['cf-turnstile-response'] === 'string') {
      payload.token = payload['cf-turnstile-response'];
    }

    // 1. Honeypot check
    if (payload.website_url_hp && String(payload.website_url_hp).trim() !== '') {
      console.info('[Playbook] Bot caught by honeypot. Returning silent fake-success.');
      return NextResponse.json({
        success: true,
        message: 'The Founder-Author Playbook is on its way.',
        downloadUrl: '/api/playbooks/founder-author/download',
      });
    }

    // 2. Validate input schema
    const parsed = playbookSubscribeSchema.safeParse(payload);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message || 'Invalid input.';
      return NextResponse.json({ error: issue }, { status: 400 });
    }

    const { name, email: rawEmail, company, token, _rendered_at } = parsed.data;

    // 3. Server-side Cloudflare Turnstile verification
    const turnstileResult = await verifyTurnstileToken(token, clientIp);
    if (!turnstileResult.success) {
      return NextResponse.json(
        { error: turnstileResult.error || 'CAPTCHA verification failed.' },
        { status: 400 }
      );
    }

    // 4. Rate Limiting (max 5 submissions / IP / hour)
    const rateLimit = await checkRateLimit(clientIp, 'playbook_founder_author', 5);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait before submitting again.' },
        { status: 429 }
      );
    }

    // 5. Spam heuristic checks
    let isSpam = false;
    const spamReasons: string[] = [];

    const timeCheck = isValidTimeDelta(_rendered_at, 3);
    if (!timeCheck.isValid && _rendered_at) {
      isSpam = true;
      spamReasons.push(`Inhuman submission speed (${timeCheck.elapsedSeconds.toFixed(1)}s)`);
    }

    const gibberishCheck = isGibberishName(name);
    if (gibberishCheck.isSpam) {
      isSpam = true;
      spamReasons.push(gibberishCheck.reason || 'Gibberish name pattern');
    }

    if (isDisposableEmail(rawEmail)) {
      isSpam = true;
      spamReasons.push('Disposable email domain');
    }

    if (hasExcessiveDots(rawEmail)) {
      isSpam = true;
      spamReasons.push('Excessive dot patterns in Gmail address');
    }

    const normalized = normalizeEmail(rawEmail);
    const spamReasonStr = spamReasons.length > 0 ? spamReasons.join('; ') : null;

    // 6. Persist subscriber using existing newsletter store
    await addNewsletterSubscriber(normalized, 'playbook:founder-author', isSpam, spamReasonStr);

    // 7. Send delivery + notification emails if not flagged as spam
    const pdfFilePath = path.join(process.cwd(), 'src', 'assets', 'playbooks', playbook.pdfFileName);
    if (!isSpam) {
      if (typeof after === 'function') {
        after(async () => {
          await sendPlaybookEmails(
            name,
            normalized,
            company || '',
            pdfFilePath,
            playbook.pdfDownloadFilename
          );
        });
      } else {
        sendPlaybookEmails(
          name,
          normalized,
          company || '',
          pdfFilePath,
          playbook.pdfDownloadFilename
        ).catch((err) => {
          console.warn('[Playbook] Background email error:', err);
        });
      }
    }

    // 8. Redirect for non-JS HTML form POST or return JSON
    if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const targetUrl = new URL('/playbooks/founder-author?downloaded=true#download', req.url);
      return NextResponse.redirect(targetUrl, 303);
    }

    return NextResponse.json({
      success: true,
      message: 'The Founder-Author Playbook has been sent to your inbox.',
      downloadUrl: '/api/playbooks/founder-author/download',
    });
  } catch (error: unknown) {
    console.error('[Playbook] Subscription error:', error);
    const message = error instanceof Error ? error.message : 'Unable to process request. Please try again.';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
