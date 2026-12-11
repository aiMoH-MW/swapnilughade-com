'use client';

import React, { useEffect, useRef } from 'react';

type TurnstileRenderSize = 'normal' | 'compact' | 'flexible';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement | string,
        params: {
          sitekey: string;
          theme?: 'light' | 'dark' | 'auto';
          callback?: (token: string) => void;
          'error-callback'?: (error: unknown) => void;
          'expired-callback'?: () => void;
          size?: TurnstileRenderSize;
        }
      ) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
    onTurnstileLoad?: () => void;
  }
}

interface TurnstileWidgetProps {
  onVerify: (token: string) => void;
  onError?: (error: string) => void;
  theme?: 'light' | 'dark' | 'auto';
  size?: TurnstileRenderSize | 'invisible';
  resetKey?: number;
  className?: string;
}

export function TurnstileWidget({
  onVerify,
  onError,
  theme = 'auto',
  size = 'flexible',
  resetKey = 0,
  className = '',
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const onVerifyRef = useRef(onVerify);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onVerifyRef.current = onVerify;
    onErrorRef.current = onError;
  }, [onVerify, onError]);

  const siteKey = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '').trim();
  // Cloudflare Turnstile only accepts 'normal' | 'compact' | 'flexible' in render().
  // Passing 'invisible' throws a TurnstileError; widget visibility is controlled in the Cloudflare Dashboard.
  const renderSize: TurnstileRenderSize = size === 'invisible' ? 'flexible' : size;

  useEffect(() => {
    // If no site key is provided (e.g. dev environment before keys set), bypass gracefully
    if (!siteKey || siteKey.includes('placeholder')) {
      onVerifyRef.current('dev-mock-turnstile-token');
      return;
    }

    let isMounted = true;
    let attachedScript: HTMLScriptElement | null = null;

    function initTurnstile() {
      if (!isMounted || !window.turnstile || !containerRef.current || widgetIdRef.current) return;
      try {
        const id = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme,
          size: renderSize,
          callback: (token: string) => {
            if (isMounted) onVerifyRef.current(token);
          },
          'error-callback': (err: unknown) => {
            if (isMounted) {
              onVerifyRef.current('');
              onErrorRef.current?.(typeof err === 'string' ? err : 'Turnstile error');
            }
          },
          'expired-callback': () => {
            if (isMounted) onVerifyRef.current('');
          },
        });
        widgetIdRef.current = id;
      } catch (err) {
        console.warn('[Turnstile] Render warning:', err);
        if (isMounted) {
          onErrorRef.current?.(err instanceof Error ? err.message : 'Turnstile render failed');
        }
      }
    }

    function handleScriptLoad() {
      if (attachedScript) {
        attachedScript.dataset.turnstileStatus = 'loaded';
      }
      initTurnstile();
    }

    function handleScriptError() {
      if (attachedScript) {
        attachedScript.dataset.turnstileStatus = 'error';
      }
      if (isMounted) {
        onErrorRef.current?.('Failed to load security verification script.');
      }
    }

    if (window.turnstile) {
      initTurnstile();
    } else {
      const existingScript = document.getElementById('cloudflare-turnstile-script') as HTMLScriptElement | null;
      if (existingScript && existingScript.dataset.turnstileStatus === 'error') {
        existingScript.remove();
      }

      const activeScript = document.getElementById('cloudflare-turnstile-script') as HTMLScriptElement | null;
      if (!activeScript) {
        const script = document.createElement('script');
        script.id = 'cloudflare-turnstile-script';
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstileStatus = 'loading';
        attachedScript = script;
        script.addEventListener('load', handleScriptLoad);
        script.addEventListener('error', handleScriptError);
        document.head.appendChild(script);
      } else {
        attachedScript = activeScript;
        activeScript.addEventListener('load', handleScriptLoad);
        activeScript.addEventListener('error', handleScriptError);
        if (window.turnstile) {
          handleScriptLoad();
        }
      }
    }

    return () => {
      isMounted = false;
      if (attachedScript) {
        attachedScript.removeEventListener('load', handleScriptLoad);
        attachedScript.removeEventListener('error', handleScriptError);
      }
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
          widgetIdRef.current = null;
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [siteKey, theme, renderSize]);

  useEffect(() => {
    if (resetKey === 0) return;
    if (!siteKey || siteKey.includes('placeholder')) {
      onVerifyRef.current('dev-mock-turnstile-token');
      return;
    }
    if (widgetIdRef.current && window.turnstile) {
      try {
        onVerifyRef.current('');
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        // ignore reset errors
      }
    }
  }, [resetKey, siteKey]);

  if (!siteKey || siteKey.includes('placeholder')) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      className={`turnstile-container ${className}`}
      style={{ minHeight: size === 'invisible' ? '0' : '65px', margin: '8px 0' }}
    />
  );
}
