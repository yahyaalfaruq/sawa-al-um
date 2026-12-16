'use client';

import React, { useEffect, useState } from 'react';
import { ProfileSettingsPanel } from '@/components/ProfileSettingsPanel';
import {
  getOperatorSession,
  OperatorSession,
  updateOperatorProfile
} from '@/lib/students-store';

export default function PendataanProfilPage() {
  const [session, setSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    const sync = () => setSession(getOperatorSession());
    sync();
    window.addEventListener('sawa-session-changed', sync);
    return () => window.removeEventListener('sawa-session-changed', sync);
  }, []);

  if (!session) return null;

  return (
    <ProfileSettingsPanel
      key={`${session.email}-${session.name}`}
      name={session.name}
      loginIdentifier={session.email}
      loginLabel="Email / Username Login"
      roleLabel={session.role}
      statusLabel={session.mode === 'supabase' ? 'Akun Terverifikasi' : 'Mode Demo Lokal'}
      scopeLabel="Buku Induk Digital & PSB • SAWA ISC"
      phone={session.phone}
      address={session.address}
      avatarUrl={session.avatarUrl}
      useSupabaseAuth={session.mode === 'supabase'}
      onSaveProfile={async patch => {
        await updateOperatorProfile({
          name: patch.name,
          email: patch.loginIdentifier,
          phone: patch.phone,
          address: patch.address,
          avatarUrl: patch.avatarUrl
        });
      }}
    />
  );
}
