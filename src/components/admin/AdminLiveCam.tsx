'use client';

import React from 'react';
import { AdminShell } from '@/components/AdminShell';
import { AdminLiveConsole } from '@/components/admin/AdminLiveConsole';

export function AdminLiveCam() {
  return (
    <AdminShell fullBleed>
      <AdminLiveConsole />
    </AdminShell>
  );
}
