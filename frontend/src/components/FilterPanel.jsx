import React from 'react';
import { Car, PersonStanding, Sun, Cloud, CloudRain, Snowflake, UtensilsCrossed, Coffee, Users, AlertCircle, CheckCircle } from 'lucide-react';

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

export default function FilterPanel({ weather, setWeather, craving, setCraving, hasCar, setHasCar, groupSize, setGroupSize, eligibleCount, filterError, disabled }) {
  return (
    <div className="bg-white rounded-3xl p-5 shadow-sm border border-black/5 space-y-5" data-testid="filter-panel">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">How are you getting there?</p>
        <div className="flex gap-2 flex-wrap">
          <FilterButton active={hasCar} onClick={() => !disabled && setHasCar(true)} icon={Car} label="With Car" testId="filter-car-yes" disabled={disabled} />
          <FilterButton active={!hasCar} onClick={() => !disabled && setHasCar(false)} icon={PersonStanding} label="No Car (Walk)" testId="filter-car-no" disabled={disabled} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">How's the weather?</p>
        <div className="flex gap-2 flex-wrap">
          <FilterButton active={weather === 'sunny'} onClick={() => !disabled && setWeather('sunny')} icon={Sun} label="Sunny" testId="filter-weather-sunny" disabled={disabled} />
          <FilterButton active={weather === 'cloudy'} onClick={() => !disabled && setWeather('cloudy')} icon={Cloud} label="Cloudy" testId="filter-weather-cloudy" disabled={disabled} />
          <FilterButton active={weather === 'rainy'} onClick={() => !disabled && setWeather('rainy')} icon={CloudRain} label="Rainy" testId="filter-weather-rainy" disabled={disabled} />
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#5C5C5C] mb-3">What are you craving?</p>
        <div className="flex gap-2 flex-wrap">
          <FilterButton active={craving === 'aircon'} onClick={() => !disabled && setCraving('aircon')} icon={Snowflake} label="Aircon" testId="filter-craving-aircon" disabled={disabled} />
          <FilterButton active={craving === 'chinese'} onClick={() => !disabled && setCraving('chinese')} icon={UtensilsCrossed} label="Chinese" testId="filter-craving-chinese" disabled={disabled} />
          <FilterButton active={craving === 'coffee'} onClick={() => !disabled && setCraving('coffee')} icon={Coffee} label="Nice Coffee" testId="filter-craving-coffee" disabled={disabled} />
        </div>
      </div>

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
