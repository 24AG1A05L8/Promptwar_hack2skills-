import React from 'react';
import { DataTrustStatus } from '../types';
import { ShieldCheck, Radio, AlertCircle, Clock, Database, HelpCircle } from 'lucide-react';

interface TrustBadgeProps {
  status: DataTrustStatus;
  timestamp?: string;
  source?: string;
  className?: string;
  compact?: boolean;
}

export const TrustBadge: React.FC<TrustBadgeProps> = ({
  status,
  timestamp,
  source,
  className = '',
  compact = false,
}) => {
  const configs: Record<
    DataTrustStatus,
    { label: string; bg: string; text: string; border: string; icon: React.ReactNode; desc: string }
  > = {
    LIVE: {
      label: 'LIVE',
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      text: 'text-emerald-700 dark:text-emerald-400',
      border: 'border-emerald-200 dark:border-emerald-800',
      icon: <Radio className="w-3 h-3 animate-pulse text-emerald-600" />,
      desc: 'Active connected API or calibrated IoT telemetry device.',
    },
    VERIFIED: {
      label: 'VERIFIED',
      bg: 'bg-blue-50 dark:bg-blue-950/40',
      text: 'text-blue-700 dark:text-blue-400',
      border: 'border-blue-200 dark:border-blue-800',
      icon: <ShieldCheck className="w-3 h-3 text-blue-600" />,
      desc: 'Inspected and certified by an authorized government official or accredited laboratory.',
    },
    REPORTED: {
      label: 'REPORTED',
      bg: 'bg-amber-50 dark:bg-amber-950/40',
      text: 'text-amber-800 dark:text-amber-400',
      border: 'border-amber-200 dark:border-amber-800',
      icon: <AlertCircle className="w-3 h-3 text-amber-600" />,
      desc: 'Field report submitted by a citizen, currently in administrative verification.',
    },
    DEMO: {
      label: 'DEMO',
      bg: 'bg-purple-50 dark:bg-purple-950/40',
      text: 'text-purple-700 dark:text-purple-400',
      border: 'border-purple-200 dark:border-purple-800',
      icon: <Database className="w-3 h-3 text-purple-600" />,
      desc: 'Simulated demonstration dataset for evaluation where restricted government credentials apply.',
    },
    STALE: {
      label: 'STALE',
      bg: 'bg-orange-50 dark:bg-orange-950/40',
      text: 'text-orange-800 dark:text-orange-400',
      border: 'border-orange-200 dark:border-orange-800',
      icon: <Clock className="w-3 h-3 text-orange-600" />,
      desc: 'Data older than freshness threshold; pending synchronization.',
    },
    UNAVAILABLE: {
      label: 'UNAVAILABLE',
      bg: 'bg-slate-100 dark:bg-slate-800',
      text: 'text-slate-600 dark:text-slate-400',
      border: 'border-slate-300 dark:border-slate-700',
      icon: <HelpCircle className="w-3 h-3 text-slate-500" />,
      desc: 'External official API service temporarily unreachable.',
    },
  };

  const cfg = configs[status] || configs.REPORTED;

  return (
    <span
      title={`${cfg.label}: ${cfg.desc}${source ? ` [Source: ${source}]` : ''}${timestamp ? ` (${timestamp})` : ''}`}
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold border transition-all ${cfg.bg} ${cfg.text} ${cfg.border} ${className}`}
    >
      {cfg.icon}
      <span>{cfg.label}</span>
      {!compact && timestamp && (
        <span className="text-[10px] opacity-75 font-normal ml-0.5 hidden sm:inline">
          • {timestamp}
        </span>
      )}
    </span>
  );
};
