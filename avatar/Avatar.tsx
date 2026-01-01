
import React, { useEffect, useState, useMemo } from 'react';

interface AvatarProps {
  intensity: number;
  isThinking: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({ intensity, isThinking }) => {
  const [blink, setBlink] = useState(false);
  const [visemeIndex, setVisemeIndex] = useState(0);

  // Random Blinking Logic
  useEffect(() => {
    const triggerBlink = () => {
      setBlink(true);
      setTimeout(() => setBlink(false), 120);
      setTimeout(triggerBlink, Math.random() * 5000 + 2000);
    };
    const timeoutId = setTimeout(triggerBlink, 3000);
    return () => clearTimeout(timeoutId);
  }, []);

  // Viseme cycling logic driven by audio intensity
  useEffect(() => {
    if (intensity > 0.05) {
      const interval = setInterval(() => {
        setVisemeIndex(Math.floor(Math.random() * 14) + 1);
      }, 80);
      return () => clearInterval(interval);
    } else {
      setVisemeIndex(0);
    }
  }, [intensity]);

  const mouthPath = useMemo(() => {
    const cx = 627.5;
    const cy = 345;
    const baseW = 40;
    const baseH = 6;
    
    // Viseme Definitions: [Width Mult, Height Mult, Y-Offset]
    const visemes: Record<number, [number, number, number]> = {
      0: [1, 1, 0],     // sil
      1: [0.8, 0.4, 0],   // PP
      2: [1.1, 0.7, 2],   // FF
      3: [1, 0.6, 0],     // TH
      4: [1.2, 1.1, 0],   // DD
      5: [1.1, 1.3, 0],   // kk
      6: [0.9, 1.4, 0],   // CH
      7: [1.3, 0.5, 0],   // SS
      8: [1.1, 1.0, 0],   // nn
      9: [0.9, 0.7, 0],   // RR
      10: [1.4, 3.2, 4],  // aa
      11: [1.5, 1.1, 0],  // E
      12: [1.3, 1.4, 0],  // I
      13: [0.7, 2.8, 2],  // O
      14: [0.6, 1.9, 2],  // U
    };

    const [wMult, hMult, yOff] = visemes[visemeIndex] || visemes[0];
    const activeW = baseW * wMult * (1 + intensity * 0.4);
    const activeH = (baseH + intensity * 25) * hMult;
    const activeY = cy + yOff;

    if (intensity < 0.05) {
      // Resting smile
      return `M 607 345 C 620 352 635 352 648 345`;
    }

    // Dynamic mouth shape
    return `M ${cx - activeW/2} ${activeY} 
            C ${cx - activeW/2} ${activeY + activeH}, ${cx + activeW/2} ${activeY + activeH}, ${cx + activeW/2} ${activeY} 
            C ${cx + activeW/2} ${activeY - activeH/4}, ${cx - activeW/2} ${activeY - activeH/4}, ${cx - activeW/2} ${activeY} Z`;
  }, [intensity, visemeIndex]);

  const visemeNames = ['sil','PP','FF','TH','DD','kk','CH','SS','nn','RR','aa','E','I','O','U'];

  return (
    <div className="relative w-full max-w-sm aspect-square flex items-center justify-center select-none bg-gradient-to-br from-purple-100/50 to-pink-100/50 rounded-[40px] overflow-hidden border border-white/50 shadow-2xl">
      <div 
        className="absolute inset-0 blur-[80px] opacity-25 transition-all duration-700 pointer-events-none"
        style={{ 
          backgroundColor: isThinking ? '#d946ef' : '#ec4899',
          transform: `scale(${1 + intensity * 1.8})`
        }}
      />

      <svg viewBox="400 50 455 500" className="w-full h-full drop-shadow-2xl z-10" xmlns="http://www.w3.org/2000/svg">
        <path d="M503 508 517.089 197 737.911 197 752 508Z" fill="#262626" />
        <path d="M598 445 598 399 656 399 656 445Z" fill="#FECACA" opacity="0.8"/>
        <path d="M537 265.6C537 359.6 567.167 409.733 627.5 416 687.833 409.733 718 359.6 718 265.6 718 209.2 687.833 181 627.5 181 567.167 181 537 209.2 537 265.6" fill="#FFE4E6" />
        
        {/* Glasses */}
        <g stroke="#334155" strokeWidth="2" fill="none">
          <circle cx="584" cy="292" r="28" />
          <circle cx="671" cy="292" r="28" />
          <line x1="612" y1="292" x2="643" y2="292" />
        </g>
        
        {/* Eyes */}
        <ellipse cx="584" cy="292" rx="8" ry={blink ? 0.5 : 8} fill="#1E293B"/>
        <ellipse cx="671" cy="292" rx="8" ry={blink ? 0.5 : 8} fill="#1E293B"/>
        
        {/* Nose */}
        <path d="M622 324C625.333 330.667 628.667 330.667 632 324" stroke="#F43F5E" strokeWidth="2" opacity="0.3" fill="none" />
        
        {/* Dynamic Mouth */}
        <path 
          d={mouthPath}
          fill={intensity > 0.05 ? "#450a0a" : "none"} 
          stroke="#991B1B" 
          strokeWidth={intensity > 0.05 ? "0" : "2"} 
          strokeLinecap="round"
          className="transition-all duration-75"
        />
        
        <ellipse cx="537" cy="292" rx="18" ry="29" fill="#FFE4E6"/>
        <ellipse cx="720" cy="291" rx="18" ry="29" fill="#FFE4E6"/>
        
        {/* Hair */}
        <path d="M527.196 243.434C513.672 225.484 529.351 190.858 562.217 166.096 595.083 141.334 632.69 135.811 646.214 153.761 659.738 171.711 644.059 206.337 611.193 231.099 578.327 255.861 540.72 261.384 527.196 243.434Z" fill="#262626"/>
        <path d="M633.631 146.768C650.229 131.615 684.475 142.103 710.123 170.195 735.771 198.286 743.108 233.343 726.511 248.497 709.913 263.651 675.666 253.163 650.018 225.071 624.37 196.979 617.034 161.922 633.631 146.768Z" fill="#262626"/>
        <path d="M738 199 517 199 517.45 190.843C523.115 139.818 570.224 100 627.5 100 684.776 100 731.885 139.818 737.55 190.843Z" fill="#262626"/>
        
        <path d="M777.48 530 476.519 530 476 526.931C476 477.263 543.605 437 627 437 710.395 437 778 477.263 778 526.931Z" fill="#C642B6"/>
      </svg>

      <div className="absolute bottom-6 left-6 right-6 flex justify-between px-5 py-2.5 bg-white/70 backdrop-blur-xl rounded-2xl border border-white/50 shadow-lg z-20">
        <span className="text-[10px] font-mono font-black text-slate-600 uppercase tracking-widest">
          LVL: {(intensity * 100).toFixed(0)}%
        </span>
        <span className="text-[10px] font-mono font-black text-slate-600 uppercase tracking-widest">
          PHM: {visemeNames[visemeIndex]}
        </span>
      </div>
    </div>
  );
};
