'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

export function SplashLoader() {
  const pathname = usePathname();
  const isPendataan = pathname?.startsWith('/pendataan');
  const [phase, setPhase] = useState<'visible' | 'fading' | 'gone'>('visible');

  useEffect(() => {
    if (isPendataan) {
      setPhase('gone');
      return;
    }
    let fadeTimer: ReturnType<typeof setTimeout> | undefined;
    let removeTimer: ReturnType<typeof setTimeout> | undefined;

    const startFadeOut = () => {
      setPhase(prev => (prev === 'gone' ? 'gone' : 'fading'));
      removeTimer = setTimeout(() => {
        setPhase('gone');
      }, 450);
    };

    const minDelay = new Promise<void>(resolve => {
      fadeTimer = setTimeout(resolve, 650);
    });

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise<void>(resolve => {
            window.addEventListener('load', () => resolve(), { once: true });
            setTimeout(resolve, 1400);
          });

    Promise.all([minDelay, pageLoaded]).then(startFadeOut);

    return () => {
      if (fadeTimer) clearTimeout(fadeTimer);
      if (removeTimer) clearTimeout(removeTimer);
    };
  }, [isPendataan]);

  if (isPendataan || phase === 'gone') return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat portal SAWA ISC Yayasan Al Umm Tabalong"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#022C22] text-white transition-opacity duration-500 no-print ${
        phase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center text-center px-6">
        <div className="w-20 h-20 rounded-xl bg-white p-2 shadow-2xl ring-1 ring-white/25 flex items-center justify-center">
          <img
            loading="lazy"
            src="/images/logo-sawa.png"
            width={68}
            height={68}
            alt="Logo SAWA ISC Yayasan Al Umm Tabalong"
            className="w-full h-full object-contain"
          />
        </div>

        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.26em] text-amber-300">
          Yayasan Al Umm Tabalong
        </p>
        <p className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
          SAWA ISC
        </p>

        <div className="mt-6 w-44 h-[2px] bg-white/15 rounded-full overflow-hidden" aria-hidden="true">
          <div className="w-2/5 h-full bg-[#D97706] rounded-full sawa-loader-bar" />
        </div>

        <p className="mt-3 text-xs text-emerald-100/75 tracking-wide">
          Menyiapkan portal sekolah...
        </p>
      </div>
    </div>
  );
}
