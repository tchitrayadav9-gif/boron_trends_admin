import React from 'react';

const KPICard = ({ title, value, icon: Icon, change, trend = 'neutral', color = 'amber', onClick }) => {
  const colorMap = {
    amber: {
      bg: 'bg-amber-50 border-amber-100',
      iconBg: 'bg-amber-100 text-amber-600',
      text: 'text-amber-700'
    },
    emerald: {
      bg: 'bg-emerald-50 border-emerald-100',
      iconBg: 'bg-emerald-100 text-emerald-600',
      text: 'text-emerald-700'
    },
    rose: {
      bg: 'bg-rose-50 border-rose-100',
      iconBg: 'bg-rose-100 text-rose-600',
      text: 'text-rose-700'
    },
    indigo: {
      bg: 'bg-indigo-50 border-indigo-100',
      iconBg: 'bg-indigo-100 text-indigo-600',
      text: 'text-indigo-700'
    },
    blue: {
      bg: 'bg-blue-50 border-blue-100',
      iconBg: 'bg-blue-100 text-blue-600',
      text: 'text-blue-700'
    },
    slate: {
      bg: 'bg-slate-50 border-slate-200',
      iconBg: 'bg-slate-200 text-slate-600',
      text: 'text-slate-700'
    }
  };

  const theme = colorMap[color] || colorMap.slate;

  return (
    <div
      onClick={onClick}
      className={`rounded-xl border bg-white p-5 shadow-sm transition-all duration-200 ${
        onClick ? 'cursor-pointer hover:shadow-md hover:border-gray-300 transform hover:-translate-y-0.5' : ''
      }`}
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="text-2xs font-semibold tracking-wider text-gray-400 uppercase">
            {title}
          </span>
          <h3 className="mt-1 text-2xl font-bold text-gray-800 tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${theme.iconBg}`}>
          <Icon size={20} />
        </div>
      </div>

      {change !== undefined && (
        <div className="mt-3.5 flex items-center gap-1.5">
          <span
            className={`text-2xs font-bold px-1.5 py-0.5 rounded-full ${
              trend === 'up'
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                : trend === 'down'
                ? 'bg-rose-50 text-rose-600 border border-rose-100'
                : 'bg-gray-100 text-gray-650'
            }`}
          >
            {trend === 'up' && '+'}
            {change}
          </span>
          <span className="text-3xs font-medium text-gray-400">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default KPICard;
