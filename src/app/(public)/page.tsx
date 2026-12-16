import { Suspense } from 'react';
import { HomeClient } from '@/components/HomeClient';

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <HomeClient />
    </Suspense>
  );
}
