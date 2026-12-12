'use client';

import React, { useEffect, useState } from 'react';
import { Radio } from 'lucide-react';
import { CameraSource, IpCameraInfo } from '@/types';
import { cn } from '@/lib/utils';

interface IpCameraCardProps {
  source: CameraSource;
  ipCamera: IpCameraInfo;
  onConfigure: (url: string, apiKey?: string) => void;
  onSelectSource: (source: CameraSource) => void;
}

function statusLabel(ipCamera: IpCameraInfo, isActive: boolean): string {
  if (!isActive) return 'Tidak aktif';
  switch (ipCamera.status) {
    case 'online':
      return 'Online';
    case 'connecting':
      return 'Menghubungkan...';
    case 'error':
      return 'Offline';
    default:
      return 'Menunggu';
  }
}

export function IpCameraCard({
  source,
  ipCamera,
  onConfigure,
  onSelectSource,
}: IpCameraCardProps) {
  const [url, setUrl] = useState(ipCamera.url ?? '');
  const [apiKey, setApiKey] = useState('');
  const isActive = source === 'ipcam';

  useEffect(() => {
    setUrl(ipCamera.url ?? '');
  }, [ipCamera.url]);

  const canSubmit = url.trim().length >= 8;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!canSubmit) return;
    onConfigure(url.trim(), apiKey.trim() ? apiKey.trim() : undefined);
    setApiKey('');
  };

  const handleActivate = () => {
    if (!isActive) onSelectSource('ipcam');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 shadow-sm space-y-3 transition-colors"
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
        <div className="p-2 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 shrink-0">
          <Radio className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">IP Camera</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Stream MJPEG / snapshot JPEG dari kamera jaringan. Token dikirim backend, tidak
            disimpan di browser.
          </p>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap',
            isActive && ipCamera.status === 'online'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30'
              : isActive && ipCamera.status === 'error'
              ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30'
              : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
          )}
        >
          <span
            className={cn(
              'w-2 h-2 rounded-full',
              isActive && ipCamera.status === 'online'
                ? 'bg-emerald-500 animate-pulse'
                : isActive && ipCamera.status === 'error'
                ? 'bg-rose-500'
                : 'bg-slate-400'
            )}
          />
          {statusLabel(ipCamera, isActive)}
        </span>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="ip-camera-url"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          URL stream
        </label>
        <input
          id="ip-camera-url"
          type="url"
          inputMode="url"
          spellCheck={false}
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="http://192.168.1.10:8080/video"
          className="w-full px-3 py-2 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
        />
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="ip-camera-key"
          className="block text-xs font-semibold text-slate-700 dark:text-slate-200"
        >
          Token {ipCamera.apiKeyHeader}
        </label>
        <input
          id="ip-camera-key"
          type="password"
          autoComplete="off"
          spellCheck={false}
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          placeholder={
            ipCamera.tokenSet ? 'Tersimpan — isi hanya jika ingin mengganti' : 'Belum diatur'
          }
          className="w-full px-3 py-2 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500"
        />
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          {ipCamera.tokenSet
            ? `Token aktif dikirim sebagai header ${ipCamera.apiKeyHeader}.`
            : `Kosongkan jika kamera tidak memakai header ${ipCamera.apiKeyHeader}.`}
        </p>
      </div>

      {ipCamera.error && (
        <p className="text-[11px] text-rose-600 dark:text-rose-400">{ipCamera.error}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-white dark:focus-visible:ring-offset-slate-900"
        >
          Simpan & Hubungkan
        </button>
        <button
          type="button"
          onClick={handleActivate}
          disabled={isActive || !ipCamera.url}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          Pakai sumber ini
        </button>
      </div>
    </form>
  );
}
