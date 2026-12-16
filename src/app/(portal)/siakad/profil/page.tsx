'use client';

import React, { useEffect, useState } from 'react';
import { ProfileSettingsPanel } from '@/components/ProfileSettingsPanel';
import {
  getOperatorSession,
  OperatorSession,
  updateOperatorProfile
} from '@/lib/students-store';
import {
  getAssignedClassForSession,
  getAssignedSubjectsForSession,
  getSiakadRoleLabel,
  normalizeSiakadRole
} from '@/lib/siakad-rbac';

export default function SiakadProfilPage() {
  const [session, setSession] = useState<OperatorSession | null>(null);

  useEffect(() => {
    const sync = () => setSession(getOperatorSession());
    sync();
    window.addEventListener('sawa-session-changed', sync);
    return () => window.removeEventListener('sawa-session-changed', sync);
  }, []);

  if (!session) return null;

  const roleKey = normalizeSiakadRole(session);
  const roleLabel = getSiakadRoleLabel(roleKey);
  const assignedClass = getAssignedClassForSession(session);
  const assignedSubjects = getAssignedSubjectsForSession(session);

  const scopeLabel =
    roleKey === 'wali_kelas' && assignedClass
      ? `Rombel Binaan: ${assignedClass}`
      : roleKey === 'guru' && assignedSubjects.length
      ? `Mapel: ${assignedSubjects.join(', ')}`
      : 'SIAKAD SAWA ISC • Yayasan Al Umm Tabalong';

  return (
    <ProfileSettingsPanel
      key={`${session.email}-${session.name}`}
      name={session.name}
      loginIdentifier={session.email}
      loginLabel="Email / Username Login"
      roleLabel={roleLabel}
      statusLabel={session.mode === 'supabase' ? 'Akun Terverifikasi' : 'Mode Demo Lokal'}
      scopeLabel={scopeLabel}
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
