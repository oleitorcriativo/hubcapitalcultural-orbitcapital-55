
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, RotateCcw, Activity, Cpu, BarChart2 } from 'lucide-react';

// Reusing ParticleBackground logic locally to avoid deep nesting issues if import failed
const LocalParticleBackground = ({ color = "#B39359", count = 15 }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            backgroundColor: color,
            width: Math.random() * 1.5 + 0.5 + 'px',
            height: Math.random() * 1.5 + 0.5 + 'px',
            boxShadow: `0 0 5px ${color}`,
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
            opacity: 0.05,
          }}
          animate={{
            x: [0, Math.random() * 40 - 20, 0],
            y: [0, Math.random() * 40 - 20, 0],
            opacity: [0.03, 0.15, 0.03],
          }}
          transition={{
            duration: Math.random() * 10 + 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      ))}
    </div>
  );
};

// --- SURFACE CODE DIAGRAM ---
export const SurfaceCodeDiagram: React.FC = () => {
  const [errors, setErrors] = useState<number[]>([]);
  
  const adjacency: Record<number, number[]> = {
    0: [0, 1],
    1: [0, 2],
    2: [1, 3],
    3: [2, 3],
    4: [0, 1, 2, 3],
  };

  const toggleError = (id: number) => {
    setErrors(prev => prev.includes(id) ? prev.filter(e => e !== id) : [...prev, id]);
  };

  const activeStabilizers = [0, 1, 2, 3].filter(stabId => {
    let errorCount = 0;
    Object.entries(adjacency).forEach(([dataId, stabs]) => {
        if (errors.includes(parseInt(dataId)) && stabs.includes(stabId)) {
            errorCount++;
        }
    });
    return errorCount % 2 !== 0;
  });

  return (
    <div className="flex flex-col items-center p-10 bg-matte-black/40 rounded-3xl backdrop-blur-md border border-white/5 my-8 shadow-2xl">
      <h3 className="font-serif text-2xl mb-2 text-sand-beige">Syndrome Detection</h3>
      <p className="text-[10px] text-gold-old/50 mb-10 text-center max-w-md uppercase tracking-[0.2em] font-bold">
        Simulate data errors and observe parity signals
      </p>
      
      <div className="relative w-72 h-72 bg-white/[0.02] rounded-2xl border border-white/5 p-4 flex flex-wrap justify-between content-between">
         {/* Grid Lines */}
         <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-10">
            <div className="w-2/3 h-2/3 border border-sand-beige"></div>
            <div className="absolute w-full h-[1px] bg-sand-beige"></div>
            <div className="absolute h-full w-[1px] bg-sand-beige"></div>
         </div>

         {/* Stabilizers */}
         {[
             {id: 0, x: '50%', y: '20%', type: 'Z', color: 'bg-gold-old/80'},
             {id: 1, x: '20%', y: '50%', type: 'X', color: 'bg-matte-green'},
             {id: 2, x: '80%', y: '50%', type: 'X', color: 'bg-matte-green'},
             {id: 3, x: '50%', y: '80%', type: 'Z', color: 'bg-gold-old/80'},
         ].map(stab => (
             <motion.div
                key={`stab-${stab.id}`}
                className={`absolute w-12 h-12 -ml-6 -mt-6 flex items-center justify-center text-matte-black text-xs font-bold rounded-lg transition-all duration-500 shadow-xl ${activeStabilizers.includes(stab.id) ? stab.color + ' opacity-100 scale-110 shadow-gold-old/10' : 'bg-white/5 text-white/20 opacity-40 border border-white/5'}`}
                style={{ left: stab.x, top: stab.y }}
             >
                 {stab.type}
             </motion.div>
         ))}

         {/* Data Qubits */}
         {[
             {id: 0, x: '20%', y: '20%'}, {id: 1, x: '80%', y: '20%'},
             {id: 4, x: '50%', y: '50%'}, 
             {id: 2, x: '20%', y: '80%'}, {id: 3, x: '80%', y: '80%'},
         ].map(q => (
             <button
                key={`data-${q.id}`}
                onClick={() => toggleError(q.id)}
                className={`absolute w-10 h-10 -ml-5 -mt-5 rounded-full border flex items-center justify-center transition-all duration-300 z-10 ${errors.includes(q.id) ? 'bg-gold-old border-gold-old text-matte-black scale-110' : 'bg-matte-black/60 border-white/10 text-white/20 hover:border-gold-old/40 hover:text-gold-old'}`}
                style={{ left: q.x, top: q.y }}
             >
                <div className={`w-1 h-1 rounded-full ${errors.includes(q.id) ? 'bg-matte-black animate-pulse' : 'bg-current'}`}></div>
             </button>
         ))}
      </div>

      <div className="mt-10 flex items-center gap-6 text-[9px] font-bold tracking-[0.2em] text-sand-beige/40 uppercase">
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-gold-old"></div> Error</div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-sm bg-gold-old/80"></div> Z-Check</div>
          <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-sm bg-matte-green"></div> X-Check</div>
      </div>
      
      <div className="mt-6 h-6 text-xs font-serif italic text-gold-old/60">
        {errors.length === 0 ? "System entropy minimal." : `Correction cycle triggered: ${activeStabilizers.length} violations.`}
      </div>
    </div>
  );
};

// --- TRANSFORMER DECODER DIAGRAM ---
export const TransformerDecoderDiagram: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
        setStep(s => (s + 1) % 4);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center p-10 bg-matte-black/20 rounded-3xl border border-white/5 my-8 backdrop-blur-sm">
      <h3 className="font-serif text-2xl mb-2 text-sand-beige">Neuro-Topology</h3>
      <p className="text-[10px] text-gold-old/50 mb-10 text-center max-w-md uppercase tracking-[0.2em] font-bold">
        Temporal attention mechanism visualization
      </p>

      <div className="relative w-full max-w-lg h-64 bg-matte-black/60 rounded-2xl shadow-inner overflow-hidden mb-8 border border-white/5 flex items-center justify-center gap-10 p-6">
        
        {/* Input Stage */}
        <div className="flex flex-col items-center gap-3">
            <div className={`w-20 h-20 rounded-xl border transition-all duration-700 flex items-center justify-center ${step === 0 ? 'border-gold-old/40 bg-gold-old/10' : 'border-white/5 bg-white/5'}`}>
                <div className="grid grid-cols-3 gap-1.5">
                    {[...Array(9)].map((_, i) => <div key={i} className={`w-2 h-2 rounded-full transition-colors duration-700 ${step === 0 && Math.random() > 0.6 ? 'bg-gold-old' : 'bg-white/10'}`}></div>)}
                </div>
            </div>
            <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-sand-beige/40">Lattice Input</span>
        </div>

        {/* Transition */}
        <div className="relative h-px w-8 bg-white/10">
            <motion.div 
                className="absolute top-0 left-0 h-full bg-gold-old"
                animate={{ width: step >= 1 ? "100%" : "0%" }}
            />
        </div>

        {/* Transformer Stage */}
        <div className="flex flex-col items-center gap-3">
             <div className={`w-28 h-28 rounded-2xl border transition-all duration-1000 flex flex-col items-center justify-center gap-2 relative overflow-hidden ${step === 1 || step === 2 ? 'border-gold-old/60 bg-gold-old/5 shadow-2xl shadow-gold-old/5' : 'border-white/5 bg-white/5'}`}>
                <Cpu size={28} className={step === 1 || step === 2 ? 'text-gold-old animate-pulse' : 'text-white/10'} />
                {step === 1 && (
                    <div className="absolute inset-0 flex flex-col gap-4 py-4 opacity-40">
                        <div className="w-full h-px bg-gold-old animate-pulse"></div>
                        <div className="w-full h-px bg-gold-old animate-pulse delay-200"></div>
                        <div className="w-full h-px bg-gold-old animate-pulse delay-500"></div>
                    </div>
                )}
             </div>
             <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-sand-beige/40">Attention Map</span>
        </div>

        {/* Transition */}
        <div className="relative h-px w-8 bg-white/10">
            <motion.div 
                className="absolute top-0 left-0 h-full bg-gold-old"
                animate={{ width: step >= 3 ? "100%" : "0%" }}
            />
        </div>

        {/* Output Stage */}
        <div className="flex flex-col items-center gap-3">
            <div className={`w-20 h-20 rounded-xl border transition-all duration-700 flex items-center justify-center ${step === 3 ? 'border-matte-green/60 bg-matte-green/10' : 'border-white/5 bg-white/5'}`}>
                {step === 3 ? (
                    <span className="text-3xl font-serif text-gold-old">α</span>
                ) : (
                    <div className="w-4 h-4 rounded-full bg-white/10"></div>
                )}
            </div>
            <span className="text-[9px] uppercase font-bold tracking-[0.2em] text-sand-beige/40">Correction</span>
        </div>

      </div>

      <div className="flex gap-4">
          {[0, 1, 2, 3].map(s => (
              <div key={s} className={`h-1 rounded-full transition-all duration-700 ${step === s ? 'w-12 bg-gold-old' : 'w-4 bg-white/10'}`}></div>
          ))}
      </div>
    </div>
  );
};

// --- PERFORMANCE CHART ---
export const PerformanceMetricDiagram: React.FC = () => {
    const [distance, setDistance] = useState<3 | 5 | 11>(5);
    
    const data = {
        3: { mwpm: 3.5, alpha: 2.9 },
        5: { mwpm: 3.6, alpha: 2.75 },
        11: { mwpm: 0.0041, alpha: 0.0009 } 
    };

    const currentData = data[distance];
    const maxVal = Math.max(currentData.mwpm, currentData.alpha) * 1.3;
    
    const formatValue = (val: number) => {
        if (val < 0.01) return val.toFixed(4) + '%';
        return val.toFixed(2) + '%';
    }

    return (
        <div className="flex flex-col md:flex-row gap-12 items-center p-10 bg-matte-black/40 text-sand-beige rounded-3xl my-8 border border-white/5 shadow-2xl backdrop-blur-md relative overflow-hidden">
            <LocalParticleBackground color="#D6D3C9" count={12} />
            <div className="flex-1 min-w-[280px] z-10 relative">
                <div className="inline-block px-3 py-1 bg-gold-old/10 text-gold-old text-[9px] font-bold tracking-[0.2em] uppercase rounded-full mb-4 border border-gold-old/20">Metric Comparison</div>
                <h3 className="font-serif text-3xl mb-4 text-sand-beige">Fidelity Gains</h3>
                <p className="text-sand-beige/40 text-sm mb-8 leading-relaxed font-light">
                    AlphaQubit achieves a significant reduction in Logical Error Rate (LER) across all lattice distances.
                </p>
                <div className="flex gap-3 mb-10">
                    {[3, 5, 11].map((d) => (
                        <button 
                            key={d}
                            onClick={() => setDistance(d as any)} 
                            className={`px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all duration-500 border ${distance === d ? 'bg-gold-old text-matte-black border-gold-old' : 'bg-transparent text-sand-beige/40 border-white/10 hover:border-gold-old/40 hover:text-gold-old'}`}
                        >
                            D-{d}
                        </button>
                    ))}
                </div>
                <div className="font-mono text-[9px] text-gold-old/40 flex items-center gap-3 tracking-[0.2em] uppercase">
                    <BarChart2 size={16} className="text-gold-old" /> 
                    <span>Logical Error Suppression</span>
                </div>
            </div>
            
            <div className="relative w-72 h-80 bg-white/[0.02] rounded-3xl border border-white/5 p-8 flex justify-around items-end overflow-hidden group z-10">
                <div className="absolute inset-0 bg-matte-green/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                
                {/* Background Grid Lines */}
                <div className="absolute inset-0 p-8 flex flex-col justify-between pointer-events-none opacity-[0.03]">
                   <div className="w-full h-px bg-sand-beige"></div>
                   <div className="w-full h-px bg-sand-beige"></div>
                   <div className="w-full h-px bg-sand-beige"></div>
                   <div className="w-full h-px bg-sand-beige"></div>
                </div>

                {/* Standard Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10">
                    <div className="flex-1 w-full flex items-end justify-center relative mb-4">
                        <div className="absolute -top-6 w-full text-center text-[10px] font-mono text-sand-beige/40 font-bold">{formatValue(currentData.mwpm)}</div>
                        <motion.div 
                            className="w-full bg-white/10 rounded-t-xl border-t border-x border-white/5"
                            initial={{ height: 0 }}
                            animate={{ height: `${(currentData.mwpm / maxVal) * 100}%` }}
                            transition={{ type: "spring", stiffness: 60, damping: 20 }}
                        />
                    </div>
                    <div className="text-[9px] font-bold text-sand-beige/20 uppercase tracking-[0.2em]">MWPM</div>
                </div>

                {/* AlphaQubit Bar */}
                <div className="w-20 flex flex-col justify-end items-center h-full z-10">
                     <div className="flex-1 w-full flex items-end justify-center relative mb-4">
                        <div className="absolute -top-8 w-full text-center text-[11px] font-mono text-gold-old font-bold bg-gold-old/10 py-1 rounded border border-gold-old/20 shadow-2xl backdrop-blur-md">{formatValue(currentData.alpha)}</div>
                        <motion.div 
                            className="w-full bg-gold-old rounded-t-xl shadow-[0_0_40px_rgba(179,147,89,0.15)] relative overflow-hidden"
                            initial={{ height: 0 }}
                            animate={{ height: Math.max(2, (currentData.alpha / maxVal) * 100) + '%' }}
                            transition={{ type: "spring", stiffness: 60, damping: 20, delay: 0.1 }}
                        >
                           <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/10"></div>
                        </motion.div>
                    </div>
                     <div className="text-[9px] font-bold text-gold-old uppercase tracking-[0.2em]">AlphaQubit</div>
                </div>
            </div>
        </div>
    )
}
