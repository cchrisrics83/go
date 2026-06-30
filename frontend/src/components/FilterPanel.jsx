import React from 'react';
import { Car, PersonStanding, Sun, Cloud, CloudRain, Users, AlertCircle, CheckCircle, Loader2, RefreshCw } from 'lucide-react';

const FilterButton = ({ active, onClick, icon: Icon, label, testId, disabled }) => (
  <button
    data-testid={testId}
    onClick={onClick}
    disabled={disabled}
    className={`filter-btn flex items-center gap-1.5 ${active ? 'active' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {Icon && <Icon size={15} strokeWidth={2.5} />}
    <span>{label}</span>
  </button>
);

const WEATHER_CONFIG = {
  sunny: { icon: Sun, label: 'Sunny', color: 'text-amber-500', bg: 'bg-amber-50 border-amber-100' },
  cloudy: { icon: Cloud, label: 'Cloudy', color: 'text-slate-400', bg: 'bg-slate-50 border-slate-100' },
  rainy: { icon: CloudRain, label: 'Rainy', color: 'text-blue-500', bg: 'bg-blue-50 border-blue-100' },
};

export default function FilterPanel({ weather, weatherInfo, weatherLoading, onRefresh, hasCar, setHasCar, groupSize, setGroupSize, eligibleCount, filterError, disabled }) {
  const wc = WEATHER_CONFIG[weather] || WEATHER_CONFIG.cloudy;
  const WeatherIcon = wc.icon;

  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 space-y-5" data-testid="filter-panel">

      {/* Auto-detected weather */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">Today's Weather</p>
        <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 border ${wc.bg}`} data-testid="weather-auto-display">
          {weatherLoading
            ? <Loader2 size={20} className="text-gray-400 animate-spin" />
            : <WeatherIcon size={20} className={wc.color} />
          }
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-gray-800">{weatherLoading ? 'Detecting...' : wc.label}</p>
            {weatherInfo && !weatherLoading && (
              <p className="text-xs text-gray-400 truncate">{weatherInfo.description} · {weatherInfo.area}</p>
            )}
          </div>
          <span className="text-xs text-white bg-gray-400 px-2 py-0.5 rounded-full font-semibold flex-shrink-0">Auto</span>
          <button
            onClick={onRefresh}
            disabled={weatherLoading}
            title="Refresh weather"
            data-testid="weather-refresh-btn"
            className="flex-shrink-0 text-gray-400 hover:text-[#FF5722] disabled:opacity-40 transition-colors ml-1"
          >
            <RefreshCw size={14} className={weatherLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Transport */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">How are you getting there?</p>
        <div className="flex gap-2 flex-wrap">
          <FilterButton active={hasCar} onClick={() => !disabled && setHasCar(true)} icon={Car} label="With Car" testId="filter-car-yes" disabled={disabled} />
          <FilterButton active={!hasCar} onClick={() => !disabled && setHasCar(false)} icon={PersonStanding} label="No Car (Walk)" testId="filter-car-no" disabled={disabled} />
        </div>
      </div>

      {/* Group Size */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">Group Size?</p>
        <div className="flex gap-2 flex-wrap">
          <FilterButton active={groupSize === 'small'} onClick={() => !disabled && setGroupSize('small')} icon={Users} label="1–3 pax" testId="filter-group-small" disabled={disabled} />
          <FilterButton active={groupSize === 'medium'} onClick={() => !disabled && setGroupSize('medium')} icon={Users} label="4–6 pax" testId="filter-group-medium" disabled={disabled} />
          <FilterButton active={groupSize === 'large'} onClick={() => !disabled && setGroupSize('large')} icon={Users} label=">6 pax" testId="filter-group-large" disabled={disabled} />
        </div>
      </div>

      <div className={`rounded-2xl px-4 py-3 flex items-center gap-2 text-sm font-semibold ${filterError ? 'bg-red-50 text-red-600' : 'bg-[#F0FDF4] text-[#166534]'}`} data-testid="filter-count-display">
        {filterError
          ? <><AlertCircle size={16} /><span>{filterError}</span></>
          : <><CheckCircle size={16} /><span>{eligibleCount} {eligibleCount === 1 ? 'option' : 'options'} available! Let the wheel decide.</span></>
        }
      </div>
    </div>
  );
}
