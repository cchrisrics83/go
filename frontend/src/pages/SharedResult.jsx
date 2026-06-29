import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Users, Car, Cloud, UtensilsCrossed, ArrowLeft, RefreshCw } from 'lucide-react';
import { getPlaceImage, ALL_PLACES } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const weatherIcons = { sunny: '☀', cloudy: '⛅', rainy: '🌧' };
const cravingLabels = { aircon: 'Aircon', chinese: 'Chinese', coffee: 'Nice Coffee' };
const groupLabels = { small: '1–3 pax', medium: '4–6 pax', large: '>6 pax' };

export default function SharedResult() {
  const { shareId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios.get(`${API}/result/${shareId}`)
      .then(r => setResult(r.data))
      .catch(() => setError('Hmm, this makan result has expired or does not exist lah!'))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFF9F0' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-[#FF5722] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#5C5C5C] font-semibold">Loading your makan pick...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#FFF9F0' }}>
        <div className="text-center max-w-sm">
          <p className="text-6xl mb-4">😅</p>
          <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722] mb-2">Aiyah!</h2>
          <p className="text-[#5C5C5C] mb-6">{error}</p>
          <Link to="/" className="inline-flex items-center gap-2 bg-[#FF5722] text-white rounded-full px-6 py-3 font-bold hover:bg-[#E64A19] transition-colors">
            <RefreshCw size={16} />
            Spin Your Own Wheel
          </Link>
        </div>
      </div>
    );
  }

  const winner = result.winner;
  const filters = result.filters;
  const placeData = ALL_PLACES.find(p => p.id === winner.id) || winner;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9F0', fontFamily: 'Figtree, sans-serif' }}>
      {/* Header band */}
      <div className="bg-[#FF5722] text-white text-center py-3 px-4">
        <h1 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold">Makan Makan</h1>
        <p className="text-xs opacity-80">Today's office lunch pick!</p>
      </div>

      <div className="max-w-md mx-auto px-4 py-6">
        {/* Place Card */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl">
          <div className="relative h-56">
            <img
              src={getPlaceImage(placeData)}
              alt={winner.name}
              className="w-full h-full object-cover"
              onError={e => { e.target.src = 'https://images.pexels.com/photos/33675909/pexels-photo-33675909.jpeg?w=700'; }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4">
              <span className="bg-[#FFC107] text-black text-xs font-bold px-3 py-1 rounded-full">{winner.category}</span>
              <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-white text-3xl font-bold mt-2" data-testid="shared-place-name">
                {winner.name}
              </h2>
            </div>
          </div>

          <div className="p-5 space-y-4">
            {/* Filters used */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5C5C5C] mb-2">Their lunch settings</p>
              <div className="flex flex-wrap gap-2">
                {filters.weather && (
                  <span className="flex items-center gap-1 bg-[#FFF9F0] text-[#5C5C5C] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#FFE0D0]">
                    <Cloud size={12} /> {weatherIcons[filters.weather]} {filters.weather}
                  </span>
                )}
                {filters.craving && (
                  <span className="flex items-center gap-1 bg-[#FFF9F0] text-[#5C5C5C] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#FFE0D0]">
                    <UtensilsCrossed size={12} /> {cravingLabels[filters.craving]}
                  </span>
                )}
                <span className="flex items-center gap-1 bg-[#FFF9F0] text-[#5C5C5C] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#FFE0D0]">
                  <Car size={12} /> {filters.hasCar ? 'With Car' : 'Walking'}
                </span>
                {filters.groupSize && (
                  <span className="flex items-center gap-1 bg-[#FFF9F0] text-[#5C5C5C] text-xs font-semibold px-3 py-1.5 rounded-full border border-[#FFE0D0]">
                    <Users size={12} /> {groupLabels[filters.groupSize]}
                  </span>
                )}
              </div>
            </div>

            {/* AI text */}
            {result.ai_text && (
              <div className="bg-[#FFF9F0] rounded-2xl p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF5722] mb-2">MakanBot Says</p>
                <p className="text-[#1A1A1A] text-sm leading-relaxed" data-testid="shared-ai-text">{result.ai_text}</p>
              </div>
            )}

            <Link
              to="/"
              className="flex items-center justify-center gap-2 bg-[#FF5722] text-white rounded-2xl py-3.5 font-bold text-sm hover:bg-[#E64A19] transition-colors"
              data-testid="spin-own-wheel-btn"
            >
              <RefreshCw size={15} />
              Spin Your Own Wheel!
            </Link>
          </div>
        </div>

        <p className="text-center text-xs text-[#9ca3af] mt-4">Powered by Makan Makan</p>
      </div>
    </div>
  );
}
