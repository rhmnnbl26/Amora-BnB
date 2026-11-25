import React from 'react';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  badge?: string;
  badgeColor?: 'green' | 'amber' | 'red' | 'blue' | 'purple';
  onClick?: () => void;
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtitle,
  icon,
  badge,
  badgeColor = 'green',
  onClick,
  className = '',
}) => {
  const badgeClasses = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/80',
    red: 'bg-rose-50 text-rose-700 border-rose-200/80',
    blue: 'bg-blue-50 text-blue-700 border-blue-200/80',
    purple: 'bg-purple-50 text-purple-700 border-purple-200/80',
  };

  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs hover:shadow-md transition-all duration-200 group ${
        onClick ? 'cursor-pointer hover:border-amora-300' : ''
      } ${className}`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-semibold text-slate-500 line-clamp-1">{title}</span>
        <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-600 group-hover:text-amora-600 group-hover:bg-amora-50 transition-colors shadow-2xs">
          {icon}
        </div>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <div className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight font-mono">
          {value}
        </div>
        {badge && (
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeClasses[badgeColor]}`}
          >
            {badge}
          </span>
        )}
      </div>
      {subtitle && <div className="mt-1.5 text-xs text-slate-400 font-medium">{subtitle}</div>}
    </div>
  );
};
