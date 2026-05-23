import React from 'react';

const StatsCard = ({ title, value, icon: Icon, description, trend, trendType }) => {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-[#301c15]/60 dark:bg-[#120a07] transition-all hover:shadow-md duration-200">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-bakery-800 dark:text-bakery-300">{title}</span>
        {Icon && (
          <div className="rounded-xl bg-bakery-50 p-2.5 text-bakery-600 dark:bg-bakery-950/50 dark:text-bakery-300">
            <Icon size={20} />
          </div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="text-3xl font-extrabold tracking-tight text-bakery-950 dark:text-white">{value}</h3>
        {description && (
          <div className="mt-2 flex items-center gap-2 text-xs font-medium">
            {trend && (
              <span className={trendType === 'up' ? 'text-emerald-600' : 'text-rose-600'}>
                {trend}
              </span>
            )}
            <span className="text-bakery-550 dark:text-bakery-400">{description}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default StatsCard;
