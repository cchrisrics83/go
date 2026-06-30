import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowLeft, Snowflake, PersonStanding } from 'lucide-react';
import { ALL_PLACES, getPlaceImage } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function PlacesPage() {
  const [customPlaces, setCustomPlaces] = useState([]);
  const [imageOverrides, setImageOverrides] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/places`)
      .then(({ data }) => {
        setCustomPlaces(data.custom_places || []);
        setImageOverrides(data.image_overrides || {});
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const allPlaces = useMemo(() => {
    const staticWithOverrides = ALL_PLACES.map(p => ({
      ...p,
      ...(imageOverrides[p.id] ? { imageUrl: imageOverrides[p.id] } : {}),
      isCustom: false,
    }));
    const custom = customPlaces.map(p => ({ ...p, isCustom: true }));
    return [...staticWithOverrides, ...custom];
  }, [customPlaces, imageOverrides]);

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9F0', fontFamily: 'Figtree, sans-serif' }}>
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            to="/"
            data-testid="places-back-btn"
            className="flex items-center gap-2 text-[#FF5722] font-semibold hover:opacity-75 transition-opacity"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">Back</span>
          </Link>
          <div className="flex-1">
            <h1 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722]">
              All Places
            </h1>
          </div>
          <span className="text-sm text-gray-400 font-semibold">{allPlaces.length} places</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-400">Loading places...</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4" data-testid="places-grid">
            {allPlaces.map((place, i) => (
              <motion.div
                key={place.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03, duration: 0.3 }}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                data-testid={`place-entry-${place.id}`}
              >
                {/* Image */}
                <div className="h-28 overflow-hidden bg-gray-100">
                  <img
                    src={getPlaceImage(place)}
                    alt={place.name}
                    className="w-full h-full object-cover"
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                </div>

                {/* Info */}
                <div className="p-3">
                  <p className="font-bold text-gray-800 text-xs leading-tight mb-1 line-clamp-2">{place.name}</p>
                  <p className="text-xs text-gray-400 truncate mb-2">{place.category}</p>

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1">
                    {place.aircon && (
                      <span className="flex items-center gap-0.5 bg-blue-50 text-blue-600 text-xs px-1.5 py-0.5 rounded-full font-medium">
                        <Snowflake size={9} />AC
                      </span>
                    )}
                    {place.noCar && (
                      <span className="flex items-center gap-0.5 bg-green-50 text-green-600 text-xs px-1.5 py-0.5 rounded-full font-medium">
                        <PersonStanding size={9} />Walk
                      </span>
                    )}
                    {place.isCustom && (
                      <span className="bg-orange-50 text-orange-500 text-xs px-1.5 py-0.5 rounded-full font-medium">New</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
