import React from 'react';
import {
  StatusPenjualan,
  StatusPenyerahan,
  StatusPencairanShopee,
} from '../../types';
import { CheckCircle2, Clock, XCircle, Check, ArrowDownToLine } from 'lucide-react';

interface StatusBadgeProps {
  type: 'penjualan' | 'penyerahan' | 'pencairan';
  status: StatusPenjualan | StatusPenyerahan | StatusPencairanShopee | string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, size = 'sm' }) => {
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs font-semibold';
  const iconSize = size === 'sm' ? 12 : 14;

  if (type === 'penjualan') {
    switch (status) {
      case 'Lunas':
        return (
          <span
            className={`inline-flex items-center gap-1 font-semibold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs ${sizeClass}`}
          >
            <CheckCircle2 size={iconSize} className="text-emerald-600" />
            <span>Lunas</span>
          </span>
        );
      case 'DP':
        return (
          <span
            className={`inline-flex items-center gap-1 font-semibold rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 shadow-2xs ${sizeClass}`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
            <span>DP (Keep)</span>
          </span>
        );
      case 'Batal':
        return (
          <span
            className={`inline-flex items-center gap-1 font-semibold rounded-full bg-rose-50 text-rose-700 border border-rose-200/80 shadow-2xs ${sizeClass}`}
          >
            <XCircle size={iconSize} className="text-rose-500" />
            <span>Batal</span>
          </span>
        );
      default:
        return (
          <span className={`inline-flex items-center rounded-full bg-slate-100 text-slate-700 ${sizeClass}`}>
            {status}
          </span>
        );
    }
  }

  if (type === 'penyerahan') {
    switch (status) {
      case 'Diserahkan':
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium rounded-full bg-teal-50 text-teal-700 border border-teal-200/80 shadow-2xs ${sizeClass}`}
          >
            <Check size={iconSize} className="text-teal-600" />
            <span>Diserahkan</span>
          </span>
        );
      case 'Belum Diserahkan':
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium rounded-full bg-orange-50 text-orange-700 border border-orange-200/80 shadow-2xs ${sizeClass}`}
          >
            <Clock size={iconSize} className="text-orange-500" />
            <span>Belum Diserahkan</span>
          </span>
        );
      default:
        return <span className={`rounded-full bg-slate-100 text-slate-700 ${sizeClass}`}>{status}</span>;
    }
  }

  if (type === 'pencairan') {
    switch (status) {
      case 'Belum Cair':
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 shadow-2xs ${sizeClass}`}
          >
            <Clock size={iconSize} className="text-blue-500" />
            <span>Belum Cair</span>
          </span>
        );
      case 'Sudah Cair':
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 shadow-2xs ${sizeClass}`}
          >
            <CheckCircle2 size={iconSize} className="text-emerald-600" />
            <span>Sudah Cair</span>
          </span>
        );
      case 'Sudah Ditarik':
        return (
          <span
            className={`inline-flex items-center gap-1 font-medium rounded-full bg-slate-100 text-slate-700 border border-slate-200 shadow-2xs ${sizeClass}`}
          >
            <ArrowDownToLine size={iconSize} className="text-slate-500" />
            <span>Sudah Ditarik</span>
          </span>
        );
      default:
        return <span className={`rounded-full bg-slate-100 text-slate-700 ${sizeClass}`}>{status}</span>;
    }
  }

  return (
    <span className={`rounded-full bg-slate-100 text-slate-700 ${sizeClass}`}>
      {status}
    </span>
  );
};
