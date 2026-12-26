'use client';

import { useEffect } from 'react';

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSenseUnit() {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore AdSense push errors in dev or ad-blocked environments
    }
  }, []);

  return (
    <div className="mx-auto my-6 w-full max-w-7xl px-4 text-center">
      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client="ca-pub-3019578774456563"
        data-ad-slot="4242044090"
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
