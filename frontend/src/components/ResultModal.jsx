import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle, Link, RotateCcw, MapPin, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';
import { getPlaceImage } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export default function ResultModal({ isOpen, winner, filters, onClose }) {
  const [aiText, setAiText] = useState('');
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [shareId, setShareId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const aiTextRef = useRef('');
  const abortRef = useRef(null);

  useEffect(() => {
    if (isOpen && winner) {
      setAiText('');
      setShareId(null);
      aiTextRef.current = '';
      streamAI();
    }
    return () => { abortRef.current?.abort(); };
  }, [isOpen, winner]);

  const streamAI = async () => {
    setIsLoadingAI(true);
    abortRef.current = new AbortController();
    try {
      const resp = await fetch(`${API}/ai-recommend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortRef.current.signal,
        body: JSON.stringify({
          weather: filters.weather,
          craving: filters.craving,
          has_car: filters.hasCar,
          group_size: filters.groupSize,
          place_name: winner.name,
          place_description: winner.description,
          place_category: winner.category,
        }),
      });
      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        for (const line of chunk.split('\n')) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (!data.trim() || data.trim() === '[DONE]') continue;
            aiTextRef.current += data;
            setAiText(aiTextRef.current);
          }
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setAiText(`${winner.name} is a fantastic choice lah! Your team will love it!`);
        aiTextRef.current = `${winner.name} is a fantastic choice lah! Your team will love it!`;
      }
    } finally {
      setIsLoadingAI(false);
    }
  };

  const getSaveId = async () => {
    if (shareId) return shareId;
    setIsSaving(true);
    try {
      const { data } = await axios.post(`${API}/share`, {
        winner: { id: winner.id, name: winner.name, category: winner.category, description: winner.description, imageKey: winner.imageKey },
        filters: { weather: filters.weather, craving: filters.craving, hasCar: filters.hasCar, groupSize: filters.groupSize },
        ai_text: aiTextRef.current || aiText,
      });
      setShareId(data.share_id);
      return data.share_id;
    } catch {
      toast.error('Could not save result. Try again!');
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const handleWhatsApp = async () => {
    const id = await getSaveId();
    if (!id) return;
    const url = `${window.location.origin}/share/${id}`;
    const msg = `Makan Makan says: Go to ${winner.name} for lunch lah! ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handleCopyLink = async () => {
    const id = await getSaveId();
    if (!id) return;
    const url = `${window.location.origin}/share/${id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link copied! Share the makan joy!');
    } catch {
      toast.error('Could not copy link.');
    }
  };

  const groupLabel = { small: '1–3 pax', medium: '4–6 pax', large: '>6 pax' }[filters?.groupSize] || '';
  const transportLabel = filters?.hasCar ? 'By Car' : 'Walking';
  const weatherLabel = { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy' }[filters?.weather] || '';
  const cravingLabel = { aircon: 'Aircon', chinese: 'Chinese', coffee: 'Nice Coffee' }[filters?.craving] || '';

  if (!winner) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
          onClick={e => e.target === e.currentTarget && onClose()}
          data-testid="result-modal"
        >
          <motion.div
            initial={{ scale: 0.8, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.8, y: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="bg-white rounded-3xl overflow-hidden w-full max-w-md shadow-2xl"
            data-testid="result-modal-content"
          >
            {/* Place Image */}
            <div className="relative h-52 overflow-hidden">
              <img
                src={getPlaceImage(winner)}
                alt={winner.name}
                className="w-full h-full object-cover"
                onError={e => { e.target.src = 'https://images.pexels.com/photos/33675909/pexels-photo-33675909.jpeg?w=700'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <button
                onClick={onClose}
                className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm rounded-full p-2 text-white hover:bg-white/30 transition-colors"
                data-testid="result-modal-close"
              >
                <X size={18} />
              </button>
              <div className="absolute bottom-3 left-4">
                <span className="bg-[#FFC107] text-black text-xs font-bold px-3 py-1 rounded-full">{winner.category}</span>
              </div>
            </div>

            <div className="p-5 space-y-4">
              {/* Title */}
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#FF5722] mb-1">Today's Makan Pick!</p>
                <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-3xl font-bold text-[#1A1A1A]" data-testid="result-place-name">
                  {winner.name}
                </h2>
                <div className="flex items-center gap-1 mt-1 text-gray-500 text-sm">
                  <MapPin size={13} />
                  <span>{winner.category}</span>
                </div>
              </div>

              {/* Filter summary badges */}
              <div className="flex flex-wrap gap-1.5">
                {[weatherLabel, cravingLabel, transportLabel, groupLabel].filter(Boolean).map((tag, i) => (
                  <span key={i} className="bg-[#FFF9F0] text-[#5C5C5C] text-xs font-semibold px-2.5 py-1 rounded-full border border-[#FFE0D0]">
                    {tag}
                  </span>
                ))}
              </div>

              {/* AI Recommendation */}
              <div className="bg-[#FFF9F0] rounded-2xl p-4" data-testid="ai-recommendation">
                <div className="flex items-center gap-1.5 mb-2">
                  <Sparkles size={14} className="text-[#FF5722]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#FF5722]">MakanBot Says</span>
                </div>
                {isLoadingAI && !aiText ? (
                  <div className="flex gap-1 items-center">
                    <div className="w-2 h-2 bg-[#FF5722] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2 h-2 bg-[#FF5722] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2 h-2 bg-[#FF5722] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                ) : (
                  <p className="text-[#1A1A1A] text-sm leading-relaxed" data-testid="ai-text">
                    {aiText}
                    {isLoadingAI && <span className="inline-block w-1 h-4 bg-[#FF5722] animate-pulse ml-0.5 align-middle" />}
                  </p>
                )}
              </div>

              {/* Share Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleWhatsApp}
                  disabled={isSaving}
                  className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] text-white rounded-2xl py-3 font-bold text-sm hover:bg-[#1da851] transition-colors disabled:opacity-60"
                  data-testid="share-whatsapp-btn"
                >
                  <MessageCircle size={16} />
                  {isSaving ? 'Saving...' : 'Share via WhatsApp'}
                </button>
                <button
                  onClick={handleCopyLink}
                  disabled={isSaving}
                  className="flex items-center justify-center gap-2 bg-[#03A9F4] text-white rounded-2xl px-4 py-3 font-bold text-sm hover:bg-[#0288d1] transition-colors disabled:opacity-60"
                  data-testid="share-copy-link-btn"
                >
                  <Link size={16} />
                </button>
              </div>

              <button
                onClick={onClose}
                className="w-full flex items-center justify-center gap-2 border-2 border-gray-200 text-gray-600 rounded-2xl py-3 font-semibold text-sm hover:bg-gray-50 transition-colors"
                data-testid="spin-again-btn"
              >
                <RotateCcw size={15} />
                Spin Again!
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
