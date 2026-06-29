import React, { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import SpinWheel from '@/components/SpinWheel';
import FilterPanel from '@/components/FilterPanel';
import ResultModal from '@/components/ResultModal';
import { filterPlaces, ALL_PLACES } from '@/constants/places';

const Marquee = () => (
  <div className="marquee-container bg-[#FF5722] text-white py-2.5">
    <div className="marquee-inner text-xs sm:text-sm font-bold tracking-widest">
      {['MAKAN MAKAN', 'NO MORE DEBATES', 'TIME TO EAT LAH', 'SPIN & WIN', 'HUNGRY? SPIN!', 'MAKAN MAKAN', 'NO MORE DEBATES', 'TIME TO EAT LAH', 'SPIN & WIN', 'HUNGRY? SPIN!', 'MAKAN MAKAN', 'NO MORE DEBATES', 'TIME TO EAT LAH', 'SPIN & WIN', 'HUNGRY? SPIN!'].map((t, i) => (
        <span key={i} className="mx-6">{t} •</span>
      ))}
    </div>
  </div>
);

export default function Home() {
  const [weather, setWeather] = useState('sunny');
  const [craving, setCraving] = useState('aircon');
  const [hasCar, setHasCar] = useState(true);
  const [groupSize, setGroupSize] = useState('small');
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const wheelRef = useRef(null);

  const { places: eligiblePlaces, error: filterError } = useMemo(
    () => filterPlaces(weather, craving, hasCar, groupSize),
    [weather, craving, hasCar, groupSize]
  );

  const handleSpin = async () => {
    if (isSpinning || eligiblePlaces.length === 0) return;
    const winnerIndex = Math.floor(Math.random() * eligiblePlaces.length);
    const winner = eligiblePlaces[winnerIndex];
    setCurrentWinner(winner);
    setIsSpinning(true);
    try {
      await wheelRef.current.spin(winnerIndex);
      setShowResult(true);
    } finally {
      setIsSpinning(false);
    }
  };

  const displayPlaces = eligiblePlaces.length > 0 ? eligiblePlaces : ALL_PLACES.slice(0, 12);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9F0', fontFamily: 'Figtree, sans-serif' }}>
      <Marquee />

      {/* Header */}
      <div className="text-center pt-6 pb-2 px-4">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          style={{ fontFamily: 'Fredoka, sans-serif' }}
          className="text-5xl sm:text-6xl font-bold text-[#FF5722]"
          data-testid="app-title"
        >
          Makan Makan
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-[#5C5C5C] text-base sm:text-lg mt-1"
        >
          Set your vibe, spin the wheel, eat happy!
        </motion.p>
      </div>

      {/* Main content */}
      <div className="container mx-auto px-4 py-6 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

          {/* Right: Filters (shown first on mobile) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="order-1 lg:order-2"
          >
            <FilterPanel
              weather={weather} setWeather={setWeather}
              craving={craving} setCraving={setCraving}
              hasCar={hasCar} setHasCar={setHasCar}
              groupSize={groupSize} setGroupSize={setGroupSize}
              eligibleCount={eligiblePlaces.length}
              filterError={filterError}
              disabled={isSpinning}
            />
          </motion.div>

          {/* Left: Wheel + Spin button (shown second on mobile) */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="order-2 lg:order-1 flex flex-col items-center"
          >
            <SpinWheel ref={wheelRef} places={displayPlaces} />

            <div className="mt-6 flex flex-col items-center gap-3">
              <button
                onClick={handleSpin}
                disabled={isSpinning || eligiblePlaces.length === 0}
                className="spin-btn"
                data-testid="spin-button"
              >
                {isSpinning ? 'Spinning...' : eligiblePlaces.length === 0 ? 'No Options!' : 'SPIN THE WHEEL!'}
              </button>

              {eligiblePlaces.length > 0 && !filterError && (
                <p className="text-sm text-[#5C5C5C]">
                  {eligiblePlaces.length} {eligiblePlaces.length === 1 ? 'place' : 'places'} in the spin!
                </p>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Food photo strip */}
      <div className="mt-4 pb-8 px-4 max-w-5xl mx-auto">
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 opacity-80">
          {[
            "https://images.pexels.com/photos/33675909/pexels-photo-33675909.jpeg?auto=compress&cs=tinysrgb&w=300",
            "https://images.unsplash.com/photo-1581601442673-c3370bb99d8d?w=300&q=70",
            "https://images.pexels.com/photos/31286788/pexels-photo-31286788.jpeg?auto=compress&cs=tinysrgb&w=300",
            "https://images.pexels.com/photos/10277948/pexels-photo-10277948.jpeg?auto=compress&cs=tinysrgb&w=300",
            "https://images.unsplash.com/photo-1722995690313-9ef561d30143?w=300&q=70",
          ].map((url, i) => (
            <div key={i} className="rounded-2xl overflow-hidden aspect-square">
              <img src={url} alt="food" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
            </div>
          ))}
        </div>
      </div>

      <ResultModal
        isOpen={showResult}
        winner={currentWinner}
        filters={{ weather, craving, hasCar, groupSize }}
        onClose={() => setShowResult(false)}
      />
    </div>
  );
}
