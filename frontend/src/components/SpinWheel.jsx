import React, { useRef, useEffect, useImperativeHandle, forwardRef, useCallback } from 'react';
import { motion, useAnimation } from 'framer-motion';

const COLORS = [
  '#FF5722', '#4CAF50', '#FFC107', '#03A9F4',
  '#E91E63', '#9C27B0', '#FF9800', '#00BCD4',
  '#8BC34A', '#FF6B6B', '#3F51B5', '#009688',
  '#F44336', '#2196F3', '#CDDC39', '#795548',
];

const SpinWheel = forwardRef(({ places }, ref) => {
  const canvasRef = useRef(null);
  const controls = useAnimation();
  const totalRotation = useRef(0);
  const placesRef = useRef(places);

  useEffect(() => { placesRef.current = places; }, [places]);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const S = canvas.width;
    const cx = S / 2, cy = S / 2;
    const outerR = cx - 4;
    const innerR = cx - 18;
    const n = places.length;

    ctx.clearRect(0, 0, S, S);

    if (n === 0) {
      // Empty state
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, 0, 2 * Math.PI);
      ctx.fillStyle = '#f3f4f6';
      ctx.fill();
      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 16px Figtree, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Adjust filters', cx, cy - 10);
      ctx.fillText('to see options!', cx, cy + 10);
      return;
    }

    const seg = (2 * Math.PI) / n;

    // Outer decorative ring
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, 0, 2 * Math.PI);
    ctx.fillStyle = '#FF5722';
    ctx.fill();

    // Inner white ring
    ctx.beginPath();
    ctx.arc(cx, cy, outerR - 2, 0, 2 * Math.PI);
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let i = 0; i < n; i++) {
      // Segment i center at top (-PI/2) + i * seg
      const center = -Math.PI / 2 + i * seg;
      const start = center - seg / 2;
      const end = center + seg / 2;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, innerR, start, end);
      ctx.closePath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label text along radius
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(center);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'white';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 3;
      const fs = n > 15 ? 7 : n > 10 ? 9 : n > 7 ? 10 : 12;
      ctx.font = `bold ${fs}px Fredoka, Arial, sans-serif`;
      const maxC = n > 13 ? 11 : n > 9 ? 14 : 17;
      const lbl = places[i].name.length > maxC ? places[i].name.slice(0, maxC - 1) + '…' : places[i].name;
      ctx.fillText(lbl, innerR - 12, 4);
      ctx.restore();
    }

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    ctx.strokeStyle = '#FF5722';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 0;
    ctx.fillText('🍽', cx, cy);
  }, [places]);

  useEffect(() => {
    controls.set({ rotate: 0 });
    totalRotation.current = 0;
    drawWheel();
  }, [places, drawWheel, controls]);

  const spin = useCallback(async (winnerIndex) => {
    const n = placesRef.current.length;
    if (n === 0) return;
    const segAngle = 360 / n;

    // Segment i center at: i * segAngle from top (since we draw seg 0 centered at top)
    // To bring winnerIndex to top: rotate so winnerIndex*segAngle aligns to 0 (top)
    const R_target = ((360 - winnerIndex * segAngle) % 360 + 360) % 360;
    const prev = totalRotation.current;
    const prevMod = ((prev % 360) + 360) % 360;
    let delta = (R_target - prevMod + 360) % 360;
    if (delta < 5) delta += 360;

    const newRotation = prev + delta + 360 * 5;
    totalRotation.current = newRotation;

    await controls.start({
      rotate: newRotation,
      transition: { duration: 4, ease: [0.17, 0.67, 0.12, 0.99] },
    });
  }, [controls]);

  useImperativeHandle(ref, () => ({ spin }), [spin]);

  return (
    <div className="relative w-full max-w-[380px] mx-auto select-none" data-testid="spin-wheel-container">
      {/* Pointer */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 z-20" style={{ marginTop: '-6px' }}>
        <svg width="28" height="36" viewBox="0 0 28 36">
          <defs>
            <filter id="ptrShadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="0" dy="2" stdDeviation="2" floodOpacity="0.35" />
            </filter>
          </defs>
          <polygon points="14,2 2,34 26,34" fill="#FF5722" stroke="white" strokeWidth="2.5" filter="url(#ptrShadow)" />
        </svg>
      </div>

      <motion.div animate={controls} style={{ transformOrigin: 'center center' }}>
        <canvas
          ref={canvasRef}
          width={380}
          height={380}
          className="w-full h-auto rounded-full"
          style={{ display: 'block', filter: 'drop-shadow(0 8px 24px rgba(0,0,0,0.18))' }}
        />
      </motion.div>
    </div>
  );
});

SpinWheel.displayName = 'SpinWheel';
export default SpinWheel;
