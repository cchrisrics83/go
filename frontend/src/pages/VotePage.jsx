import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { RefreshCw, CheckCircle, Trophy } from 'lucide-react';
import { getPlaceImage } from '@/constants/places';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;
const VOTE_DURATION = 5 * 60; // 5 minutes in seconds

const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function VotePage() {
  const { voteId } = useParams();
  const [vote, setVote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeLeft, setTimeLeft] = useState(VOTE_DURATION);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedFor, setVotedFor] = useState(null);
  const [isCasting, setIsCasting] = useState(false);

  const VOTED_KEY = `makan_vote_${voteId}`;

  const fetchVote = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API}/vote/${voteId}`);
      setVote(data);
      return data;
    } catch {
      setError('This vote does not exist or has expired lah!');
      return null;
    } finally {
      setLoading(false);
    }
  }, [voteId]);

  useEffect(() => {
    // Check localStorage for previous vote
    const stored = localStorage.getItem(VOTED_KEY);
    if (stored !== null) { setHasVoted(true); setVotedFor(parseInt(stored)); }
    fetchVote();
  }, [fetchVote]);

  // Countdown timer
  useEffect(() => {
    if (!vote?.expires_at || vote.status === 'ended') return;
    const tick = () => {
      const now = new Date();
      const expires = new Date(vote.expires_at);
      const remaining = Math.max(0, Math.floor((expires - now) / 1000));
      setTimeLeft(remaining);
      if (remaining <= 0) fetchVote(); // trigger final fetch
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [vote?.expires_at, vote?.status]);

  // Poll for vote updates (every 3s while active)
  useEffect(() => {
    if (!vote || vote.status === 'ended') return;
    const id = setInterval(fetchVote, 3000);
    return () => clearInterval(id);
  }, [vote?.status, fetchVote]);

  const handleVote = async (optionIndex) => {
    if (hasVoted || vote?.status !== 'active' || isCasting) return;
    setIsCasting(true);
    try {
      const { data } = await axios.post(`${API}/vote/${voteId}/cast`, { option_index: optionIndex });
      localStorage.setItem(VOTED_KEY, String(optionIndex));
      setHasVoted(true);
      setVotedFor(optionIndex);
      setVote(data);
    } catch (err) {
      if (err.response?.status === 400) fetchVote();
    } finally {
      setIsCasting(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#FFF9F0' }}>
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-[#FF5722] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-[#5C5C5C] font-semibold">Loading vote...</p>
      </div>
    </div>
  );

  if (error || !vote) return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ backgroundColor: '#FFF9F0' }}>
      <div className="text-center">
        <p className="text-5xl mb-4">😅</p>
        <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-2xl font-bold text-[#FF5722] mb-2">Aiyah!</h2>
        <p className="text-gray-500 mb-6">{error || 'Vote not found lah!'}</p>
        <Link to="/" className="inline-flex items-center gap-2 bg-[#FF5722] text-white rounded-full px-6 py-3 font-bold hover:bg-[#E64A19]">
          <RefreshCw size={16} /> Back to Makan Makan
        </Link>
      </div>
    </div>
  );

  const totalVotes = vote.options[0].votes + vote.options[1].votes;
  const getPct = (idx) => totalVotes === 0 ? 50 : Math.round((vote.options[idx].votes / totalVotes) * 100);
  const progressPct = Math.max(0, (timeLeft / VOTE_DURATION) * 100);
  const isEnded = vote.status === 'ended';
  const winnerIdx = vote.winner_index;

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#FFF9F0', fontFamily: 'Figtree, sans-serif' }}>
      {/* Top bar */}
      <div className="bg-[#FF5722] text-white text-center py-3 px-4">
        <h1 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-xl font-bold">Makan Makan Vote</h1>
        <p className="text-xs opacity-80">Vote for your team's lunch!</p>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">

        {/* Timer */}
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 text-center" data-testid="vote-timer">
          {isEnded ? (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-green-600 mb-1">Voting Closed!</p>
              <p className="text-4xl font-bold text-green-600" style={{ fontFamily: 'Fredoka, sans-serif' }}>Time's Up!</p>
            </div>
          ) : (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#5C5C5C] mb-1">Time Remaining</p>
              <p className="text-5xl font-bold text-[#FF5722]" style={{ fontFamily: 'Fredoka, sans-serif' }} data-testid="countdown">{formatTime(timeLeft)}</p>
              <div className="mt-3 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#FF5722] rounded-full transition-all duration-1000"
                  style={{ width: `${progressPct}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Winner announcement */}
        <AnimatePresence>
          {isEnded && winnerIdx !== null && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
              className="bg-[#FFF9F0] border-2 border-[#FFC107] rounded-3xl p-5 text-center">
              <Trophy size={32} className="text-[#FFC107] mx-auto mb-2" />
              <p className="text-xs font-bold uppercase tracking-widest text-[#FF5722] mb-1">The Team Has Decided!</p>
              <h2 style={{ fontFamily: 'Fredoka, sans-serif' }} className="text-3xl font-bold text-[#1A1A1A]" data-testid="vote-winner">
                {vote.options[winnerIdx].place.name}
              </h2>
              <p className="text-gray-500 text-sm mt-1">{vote.options[winnerIdx].votes} vote{vote.options[winnerIdx].votes !== 1 ? 's' : ''} won!</p>
              <Link to="/" className="inline-flex items-center gap-2 mt-4 bg-[#FF5722] text-white rounded-full px-6 py-2.5 font-bold text-sm hover:bg-[#E64A19]">
                <RefreshCw size={14} /> Spin Another Round!
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Options heading */}
        <p className="text-center text-[#5C5C5C] font-semibold" data-testid="vote-instruction">
          {isEnded ? `Final results — ${totalVotes} vote${totalVotes !== 1 ? 's' : ''} cast` : hasVoted ? `You voted! ${totalVotes} vote${totalVotes !== 1 ? 's' : ''} so far` : 'Tap your preferred option to vote!'}
        </p>

        {/* Vote Options */}
        <div className="grid grid-cols-2 gap-4" data-testid="vote-options">
          {vote.options.map((opt, idx) => {
            const isWinner = isEnded && winnerIdx === idx;
            const isLoser = isEnded && winnerIdx !== null && winnerIdx !== idx;
            const myVote = votedFor === idx;

            return (
              <motion.div key={idx} whileHover={!hasVoted && !isEnded ? { y: -4 } : {}}
                onClick={() => handleVote(idx)}
                className={`rounded-3xl overflow-hidden border-3 cursor-pointer transition-all shadow-sm
                  ${isWinner ? 'border-4 border-[#FFC107] shadow-yellow-200 shadow-lg' : ''}
                  ${isLoser ? 'opacity-60' : ''}
                  ${!hasVoted && !isEnded ? 'hover:shadow-lg border-2 border-gray-100' : 'border-2 border-gray-100'}
                  ${isCasting ? 'pointer-events-none' : ''}
                  bg-white`}
                data-testid={`vote-option-${idx}`}>

                {/* Image */}
                <div className="relative h-36 sm:h-44 overflow-hidden bg-gray-100">
                  <img src={getPlaceImage(opt.place)} alt={opt.place.name}
                    className={`w-full h-full object-cover transition-all ${isLoser ? 'grayscale' : ''}`}
                    onError={e => { e.target.src = 'https://images.pexels.com/photos/33675909/pexels-photo-33675909.jpeg?w=400'; }} />
                  {isWinner && (
                    <div className="absolute inset-0 bg-yellow-400/20 flex items-center justify-center">
                      <Trophy size={40} className="text-yellow-500 drop-shadow" />
                    </div>
                  )}
                  {myVote && !isEnded && (
                    <div className="absolute top-2 right-2 bg-[#FF5722] text-white rounded-full px-2 py-0.5 text-xs font-bold flex items-center gap-1">
                      <CheckCircle size={11} /> Your Vote
                    </div>
                  )}
                </div>

                <div className="p-3">
                  <h3 className="font-bold text-gray-800 text-sm mb-2 leading-tight">{opt.place.name}</h3>

                  {/* Vote bar */}
                  <div className="mb-2">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>{opt.votes} vote{opt.votes !== 1 ? 's' : ''}</span>
                      <span>{getPct(idx)}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div animate={{ width: `${getPct(idx)}%` }} transition={{ duration: 0.5 }}
                        className={`h-full rounded-full ${isWinner ? 'bg-[#FFC107]' : myVote ? 'bg-[#FF5722]' : 'bg-gray-400'}`} />
                    </div>
                  </div>

                  {/* Vote CTA */}
                  {!hasVoted && !isEnded && (
                    <div className="text-center">
                      <span className="text-xs font-bold text-[#FF5722] bg-orange-50 px-3 py-1.5 rounded-xl">
                        {isCasting ? '...' : 'Vote!'}
                      </span>
                    </div>
                  )}
                  {myVote && !isEnded && (
                    <div className="text-center">
                      <span className="text-xs font-bold text-green-600 bg-green-50 px-3 py-1.5 rounded-xl flex items-center justify-center gap-1">
                        <CheckCircle size={11} /> Voted!
                      </span>
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {!isEnded && (
          <p className="text-center text-xs text-gray-400">Results update every 3 seconds</p>
        )}
      </div>
    </div>
  );
}
