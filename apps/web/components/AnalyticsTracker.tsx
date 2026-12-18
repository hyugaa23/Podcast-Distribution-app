'use client';

import { useEffect } from 'react';
import Script from 'next/script';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function pushGtmEvent(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}

export function AnalyticsTracker() {
  const gtmId = process.env.NEXT_PUBLIC_GTM_ID || '';
  const gaId = process.env.NEXT_PUBLIC_GA_ID || '';
  const pathname = usePathname();

  useEffect(() => {
    window.dataLayer = window.dataLayer || [];
    pushGtmEvent('pe_page_view', { page_path: pathname });
    if (pathname === '/checkout/success') {
      pushGtmEvent('pe_trial_or_subscription_confirmed', { page_path: pathname });
    }
  }, [pathname]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-open-trial="true"], [data-plan]');
      if (target) {
        pushGtmEvent('pe_trial_modal_open', {
          plan: target.getAttribute('data-plan') || 'Growth',
          source_page: window.location.pathname,
        });
      }
    }
    document.addEventListener('click', onDocClick);
    return () => document.removeEventListener('click', onDocClick);
  }, []);

  return (
    <>
      {gtmId && (
        <Script
          id="pe-gtm-script"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId.replace(/[^A-Za-z0-9_-]/g, '')}');`,
          }}
        />
      )}
      {gaId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
            strategy="afterInteractive"
          />
          <Script
            id="pe-ga4-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId.replace(/[^A-Za-z0-9_-]/g, '')}');`,
            }}
          />
        </>
      )}
    </>
  );
}
