import React from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { SplashLoader } from '@/components/SplashLoader';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SplashLoader />
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
