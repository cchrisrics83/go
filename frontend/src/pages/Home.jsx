import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { X, Copy, MessageCircle, ExternalLink, CheckCircle, Users, Settings2, History, LayoutGrid } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import SpinWheel from '@/components/SpinWheel';
import FilterPanel from '@/components/FilterPanel';
import ResultModal from '@/components/ResultModal';
import { filterPlaces, ALL_PLACES } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function formatHistoryDate(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffDays = Math.floor(diffMs / 86400000);
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(iso).toLocaleDateString('en-SG', { day: 'numeric', month: 'short' });
}

function VoteStartModal({ eligiblePlaces, filters, onClose }) {
  const [selected, setSelected] = useState([]);
  const [creating, setCreating] = useState(false);
  const [voteLink, setVoteLink] = useState('');

  const togglePlace = (place) => {
    const isSelected = selected.find(p => p.id === place.id);
    if (isSelected) {
      setSelected(selected.filter(p => p.id !== place.id));
    } else if (selected.length < 2) {
      setSelected([...selected, place]);
    }
  };

  const handleCreate = async () => {
    if (selected.length !== 2 || creating) return;
    setCreating(true);
    try {
      const { data } = await axios.post(`${API}/vote/create`, { options: selected, filters });
      setVoteLink(`${window.location.origin}/vote/${data.vote_id}`);
    } catch {
      toast.error('Failed to create vote. Try again!');
    } finally {
      setCreating(false);
    }
  };

  const copyLink = () => {
    navigator.clipboard.writeText(voteLink);
    toast.success('Vote link copied!');
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`Makan time! Vote for our lunch spot: ${voteLink}`)}`, '_blank');
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }}
        className="bg-white rounded-t-3xl sm:rounded-3xl w-full sm:max-w-lg shadow-2xl flex flex-col max-h-[90vh]"
        data-testid="vote-start-modal">

        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722]">Team Vote Mode</h2>
            <p className="text-xs text-gray-500 mt-0.5">Pick 2 options to put to the vote!</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1" data-testid="vote-modal-close"><X size={20} /></button>
        </div>

        {!voteLink ? (
          <>
            <div className="flex-1 overflow-y-auto p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">{eligiblePlaces.length} eligible places</p>
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${selected.length === 2 ? 'bg-green-100 text-green-700' : 'bg-orange-50 text-[#FF5722]'}`}>
                  {selected.length}/2 selected
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {eligiblePlaces.map(place => {
                  const isSelected = !!selected.find(p => p.id === place.id);
                  const isDisabled = !isSelected && selected.length === 2;
                  return (
                    <button key={place.id} onClick={() => togglePlace(place)} disabled={isDisabled}
                      data-testid={`vote-pick-${place.id}`}
                      className={`rounded-2xl p-3 text-left border-2 transition-all text-sm font-semibold
                        ${isSelected ? 'border-[#FF5722] bg-orange-50 text-[#FF5722]' : 'border-gray-100 bg-gray-50 text-gray-700 hover:border-gray-300'}
                        ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}>
                      <div className="flex items-center gap-2">
                        <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center
                          ${isSelected ? 'border-[#FF5722] bg-[#FF5722]' : 'border-gray-300'}`}>
                          {isSelected && <CheckCircle size={10} className="text-white" strokeWidth={3} />}
                        </div>
                        <span className="truncate leading-tight">{place.name}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="p-5 border-t border-gray-100">
              <button onClick={handleCreate} disabled={selected.length !== 2 || creating}
                data-testid="vote-start-btn"
                className="w-full bg-[#FF5722] text-white rounded-2xl py-3.5 font-bold text-sm hover:bg-[#E64A19] disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                {creating ? 'Creating Vote...' : selected.length < 2 ? `Pick ${2 - selected.length} more place${2 - selected.length > 1 ? 's' : ''}` : 'Start Team Vote!'}
              </button>
            </div>
          </>
        ) : (
          <div className="p-5 space-y-4">
            <div className="text-center py-2">
              <p className="text-4xl mb-2">🎉</p>
              <h3 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-xl font-bold text-[#1A1A1A]">Vote Room Created!</h3>
              <p className="text-sm text-gray-500 mt-1">Share the link. Voting lasts 5 minutes!</p>
            </div>
            <div className="bg-gray-50 rounded-2xl p-4 flex items-center gap-3 border border-gray-200">
              <p className="flex-1 text-xs text-gray-600 truncate font-mono">{voteLink}</p>
              <button onClick={copyLink} className="text-[#FF5722] hover:opacity-70 flex-shrink-0" data-testid="copy-vote-link">
                <Copy size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={shareWhatsApp} data-testid="vote-whatsapp-share"
                className="flex items-center justify-center gap-2 bg-[#25D366] text-white rounded-2xl py-3 font-bold text-sm hover:opacity-90">
                <MessageCircle size={16} /> WhatsApp
              </button>
              <a href={voteLink} target="_blank" rel="noopener noreferrer" data-testid="vote-open-link"
                className="flex items-center justify-center gap-2 bg-[#FF5722] text-white rounded-2xl py-3 font-bold text-sm hover:bg-[#E64A19]">
                <ExternalLink size={16} /> Open Vote
              </a>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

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
  const [weather, setWeather] = useState('cloudy');
  const [weatherInfo, setWeatherInfo] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [hasCar, setHasCar] = useState(true);
  const [groupSize, setGroupSize] = useState('small');
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentWinner, setCurrentWinner] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [customPlaces, setCustomPlaces] = useState([]);
  const [imageOverrides, setImageOverrides] = useState({});
  const [showVoteModal, setShowVoteModal] = useState(false);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem('makan_history') || '[]'); }
    catch { return []; }
  });
  const wheelRef = useRef(null);

  // Auto-detect Singapore weather
  useEffect(() => {
    axios.get(`${API}/weather`).then(({ data }) => {
      setWeather(data.weather);
      setWeatherInfo({ description: data.description, area: data.area });
    }).catch(() => {
      setWeather('cloudy');
    }).finally(() => setWeatherLoading(false));
  }, []);

  const handleWeatherRefresh = () => {
    setWeatherLoading(true);
    axios.get(`${API}/weather`).then(({ data }) => {
      setWeather(data.weather);
      setWeatherInfo({ description: data.description, area: data.area });
      toast.success('Weather updated!');
    }).catch(() => {
      setWeather('cloudy');
    }).finally(() => setWeatherLoading(false));
  };

  // Fetch custom places + image overrides
  useEffect(() => {
    axios.get(`${API}/places`).then(({ data }) => {
      setCustomPlaces(data.custom_places || []);
      setImageOverrides(data.image_overrides || {});
    }).catch(() => {});
  }, []);

  // Merge static places (with overrides) + custom places — must be before eligiblePlaces
  const allMergedPlaces = useMemo(() => {
    const staticWithOverrides = ALL_PLACES.map(p => ({
      ...p,
      ...(imageOverrides[p.id] ? { imageUrl: imageOverrides[p.id] } : {}),
    }));
    return [...staticWithOverrides, ...customPlaces];
  }, [customPlaces, imageOverrides]);

  const { places: eligiblePlaces, error: filterError } = useMemo(
    () => filterPlaces(weather, hasCar, groupSize, allMergedPlaces),
    [weather, hasCar, groupSize, allMergedPlaces]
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
      // Record in lunch history
      const entry = {
        id: Date.now(),
        place: { name: winner.name, category: winner.category, imageKey: winner.imageKey, imageUrl: winner.imageUrl || '' },
        date: new Date().toISOString(),
      };
      setHistory(prev => {
        const updated = [entry, ...prev].slice(0, 5);
        localStorage.setItem('makan_history', JSON.stringify(updated));
        return updated;
      });
    } finally {
      setIsSpinning(false);
    }
  };

  const displayPlaces = eligiblePlaces.length > 0 ? eligiblePlaces : allMergedPlaces.slice(0, 12);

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
              weather={weather}
              weatherInfo={weatherInfo}
              weatherLoading={weatherLoading}
              onRefresh={handleWeatherRefresh}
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

              <button
                onClick={() => eligiblePlaces.length >= 2 && setShowVoteModal(true)}
                disabled={isSpinning || eligiblePlaces.length < 2}
                data-testid="team-vote-btn"
                className="flex items-center gap-2 text-[#FF5722] border-2 border-[#FF5722] rounded-full px-5 py-2 font-bold text-sm hover:bg-orange-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <Users size={15} /> Team Vote Mode
              </button>

              <Link to="/places" data-testid="browse-places-btn"
                className="flex items-center gap-2 text-gray-500 border border-gray-200 rounded-full px-5 py-2 font-semibold text-sm hover:bg-gray-50 transition-colors">
                <LayoutGrid size={14} /> Browse All Places
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Lunch History */}
      <AnimatePresence>
        {history.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-2 mb-2 px-4 max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <History size={13} className="text-gray-400" />
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">Past Picks</p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {history.map((entry) => (
                <div key={entry.id}
                  className="flex-shrink-0 bg-white rounded-2xl px-3 py-2.5 border border-gray-100 shadow-sm min-w-[110px]"
                  data-testid="history-entry">
                  <p className="text-xs font-bold text-gray-800 truncate">{entry.place.name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{formatHistoryDate(entry.date)}</p>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Food photo strip */}
      <div className="mt-4 pb-4 px-4 max-w-5xl mx-auto">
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

      {/* Admin link */}
      <div className="text-center pb-6">
        <Link to="/admin" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 transition-colors" data-testid="admin-link">
          <Settings2 size={12} /> Manage Places
        </Link>
      </div>

      <ResultModal
        isOpen={showResult}
        winner={currentWinner}
        filters={{ weather, hasCar, groupSize }}
        onClose={() => setShowResult(false)}
      />

      <AnimatePresence>
        {showVoteModal && (
          <VoteStartModal
            eligiblePlaces={eligiblePlaces}
            filters={{ weather, hasCar, groupSize }}
            onClose={() => setShowVoteModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
