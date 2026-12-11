'use client';

import React, { useEffect } from 'react';
import dynamic from 'next/dynamic';
import { CenterArtCanvas } from '@/components/CenterArtCanvas';
import { LeftConfigPanel } from '@/components/LeftConfigPanel';
import { RightLayerManager } from '@/components/RightLayerManager';
import { StudioHeader } from '@/components/StudioHeader';
import { useAbsurdStore } from '@/store/useAbsurdStore';

const HistoryDrawer = dynamic(
  () => import('@/components/HistoryDrawer').then((m) => m.HistoryDrawer),
  { ssr: false }
);

const ExportModal = dynamic(
  () => import('@/components/ExportModal').then((m) => m.ExportModal),
  { ssr: false }
);

const ApiSettingsModal = dynamic(
  () => import('@/components/ApiSettingsModal').then((m) => m.ApiSettingsModal),
  { ssr: false }
);

export function StudioWorkspace() {
  const loadInitialExhibit = useAbsurdStore((s) => s.loadInitialExhibit);
  const generateConcept = useAbsurdStore((s) => s.generateConcept);
  const historyDrawerOpen = useAbsurdStore((s) => s.historyDrawerOpen);
  const exportModalOpen = useAbsurdStore((s) => s.exportModalOpen);
  const settingsModalOpen = useAbsurdStore((s) => s.settingsModalOpen);

  useEffect(() => {
    loadInitialExhibit();
  }, [loadInitialExhibit]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        void generateConcept();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [generateConcept]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0B0D] text-[#F4F4F0] lg:h-screen lg:overflow-hidden">
      <StudioHeader />
      {historyDrawerOpen && <HistoryDrawer />}

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <LeftConfigPanel />
        <CenterArtCanvas />
        <RightLayerManager />
      </div>

      {exportModalOpen && <ExportModal />}
      {settingsModalOpen && <ApiSettingsModal />}
    </div>
  );
}
