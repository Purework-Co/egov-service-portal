'use client';

import { useEffect, useState } from 'react';

export function I18nInitializer({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Import and initialize i18n on client side only
    import('@/lib/i18n').then(() => {
      setReady(true);
    });
  }, []);

  if (!ready) {
    return null;
  }

  return <>{children}</>;
}