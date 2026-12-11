'use client';

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import { TurnstileWidget } from '@/components/ui/TurnstileWidget';

const emptySubscribe = () => () => {};
const getDownloadedParam = () => new URLSearchParams(window.location.search).get('downloaded') === 'true';
const getServerDownloadedParam = () => false;

interface PlaybookDownloadFormProps {
  endpoint?: string;
  initialDownloaded?: boolean;
}

export function PlaybookDownloadForm({
  endpoint = '/api/playbooks/founder-author/subscribe',
  initialDownloaded = false,
}: PlaybookDownloadFormProps) {
  const downloadedFromQuery = useSyncExternalStore(
    emptySubscribe,
    getDownloadedParam,
    getServerDownloadedParam
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileError, setTurnstileError] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const renderedAtRef = useRef<number>(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>(
    initialDownloaded ? 'success' : 'idle'
  );
  const [errorMsg, setErrorMsg] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('/api/playbooks/founder-author/download');

  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || name.trim().length < 2) {
      setStatus('error');
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!email || !email.includes('@')) {
      setStatus('error');
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!turnstileToken) {
      setStatus('error');
      setErrorMsg(
        turnstileError
          ? 'Security verification failed to load. Please refresh the page or disable script blockers, then try again.'
          : 'Security verification is still loading. Please wait a moment and try again.'
      );
      setTurnstileResetKey((prev) => prev + 1);
      return;
    }

    setStatus('loading');
    setErrorMsg('');

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          website_url_hp: honeypot,
          token: turnstileToken,
          _rendered_at: renderedAtRef.current,
        }),
      });

      const rawText = await res.text();
      let data: { error?: string; downloadUrl?: string } = {};
      if (rawText) {
        try {
          data = JSON.parse(rawText);
        } catch {
          data = {};
        }
      }

      if (res.ok) {
        setStatus('success');
        if (data.downloadUrl) {
          setDownloadUrl(data.downloadUrl);
        }
        setName('');
        setEmail('');
        setCompany('');
        setHoneypot('');
      } else {
        setStatus('error');
        setErrorMsg(data.error || 'Something went wrong. Please try again.');
        setTurnstileResetKey((prev) => prev + 1);
      }
    } catch {
      setStatus('error');
      setErrorMsg('Something went wrong. Please try again.');
      setTurnstileResetKey((prev) => prev + 1);
    }
  }

  if (status === 'success' || downloadedFromQuery) {
    return (
      <div className="pb-form-success">
        <p className="pb-form-success-title">✓ Check your inbox</p>
        <p className="pb-form-success-body">
          The Founder-Author Playbook (PDF) has been dispatched with a short note. You can also download your copy directly below:
        </p>
        <a href={downloadUrl} className="pb-download-btn">
          Download Playbook PDF →
        </a>
      </div>
    );
  }

  return (
    <form className="pb-form" action={endpoint} method="POST" onSubmit={handleSubmit}>
      <div className="pb-hp" aria-hidden="true">
        <label htmlFor="pb-hp-url">Leave this empty</label>
        <input
          id="pb-hp-url"
          type="text"
          name="website_url_hp"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <input
        type="text"
        name="name"
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        disabled={status === 'loading'}
        required
        aria-label="Your name"
      />
      <input
        type="email"
        name="email"
        placeholder="Your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={status === 'loading'}
        required
        aria-label="Your email"
      />
      <input
        type="text"
        name="company"
        placeholder="Your company (optional)"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        disabled={status === 'loading'}
        aria-label="Your company (optional)"
      />

      <TurnstileWidget
        onVerify={(token) => {
          setTurnstileToken(token);
          if (token) setTurnstileError('');
        }}
        onError={(err) => setTurnstileError(err)}
        theme="light"
        size="invisible"
        resetKey={turnstileResetKey}
      />

      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending playbook...' : 'Send me the playbook'}
      </button>

      {status === 'error' && <div className="pb-form-error">{errorMsg}</div>}
    </form>
  );
}
