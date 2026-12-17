'use client';

import dynamic from 'next/dynamic';

export const SawaBotLazy = dynamic(
  () => import('./SawaBotFloating').then(mod => mod.SawaBotFloating),
  { ssr: false }
);
