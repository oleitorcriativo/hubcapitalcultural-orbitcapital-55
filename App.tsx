
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useEffect, useRef } from 'react';
// Import motion from framer-motion to enable animations
import { motion, AnimatePresence } from 'framer-motion';
import { HeroScene, QuantumComputerScene } from './components/QuantumScene';
import { SurfaceCodeDiagram, TransformerDecoderDiagram, PerformanceMetricDiagram } from './components/Diagrams';
import { ArrowDown, Menu, X, BookOpen, Send, Sparkles, Loader2, ExternalLink, CheckCircle } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

// Subtle Particle Background Component for localized sections
export const ParticleBackground = ({ color = "#B39359", count = 20 }: { color?: string, count?: number }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {[...Array(count)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            backgroundColor: color,
            width: Math.random() * 2 + 1 + 'px',
            height: Math.random() * 2 + 1 + 'px',
            boxShadow: `0 0 8px ${color}`,
            left: Math.random() * 100 + '%',
            top: Math.random() * 100 + '%',
            opacity: 0.1,
          }}
          animate={{
            x: [0, Math.random() * 60 - 30, 0],
            y: [0, Math.random() * 60 - 30, 0],
            opacity: [0.05, 0.2, 0.05],
          }}
          transition={{
            duration: Math.random() * 15 + 15,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
};

interface Author {
  name: string;
  role: string;
  bio: string;
  link: string;
  delay: string;
}

const AUTHOR_DATA: Author[] = [
  {
    name: "Johannes Bausch",
    role: "Google DeepMind",
    bio: "Research Scientist specializing in quantum architectures and machine learning-driven error decoding.",
    link: "https://scholar.google.com/citations?user=j-bausch",
    delay: "0s"
  },
  {
    name: "Andrew W. Senior",
    role: "Google DeepMind",
    bio: "Distinguished Scientist known for pioneering work in deep learning applications across physics and biology.",
    link: "https://scholar.google.com/citations?user=andrew-senior",
    delay: "0.1s"
  },
  {
    name: "Michael Newman",
    role: "Google Quantum AI",
    bio: "Quantum Scientist leading efforts in topological codes and the practical implementation of fault-tolerant systems.",
    link: "https://scholar.google.com/citations?user=michael-newman",
    delay: "0.2s"
  },
  {
    name: "Francisco J. H. Heras",
    role: "Google DeepMind",
    bio: "Senior Research Engineer optimizing the intersection of quantum algorithms and high-fidelity neural decoders.",
    link: "https://scholar.google.com/citations?user=fjh-heras",
    delay: "0.3s"
  }
];

// Explicitly typing as React.FC to handle the special 'key' prop when mapping in JSX
const AuthorCard: React.FC<{ author: Author }> = ({ author }) => {
  return (
    <div className="flex flex-col group animate-fade-in-up items-center p-8 bg-matte-black/40 rounded-2xl border border-white/5 backdrop-blur-sm hover:shadow-2xl transition-all duration-500 w-full max-w-xs hover:border-gold-old/30 min-h-[340px]" style={{ animationDelay: author.delay }}>
      <h3 className="font-serif text-2xl text-sand-beige text-center mb-2 group-hover:text-gold-old transition-colors">{author.name}</h3>
      <p className="text-[10px] text-gold-old/60 font-bold uppercase tracking-[0.3em] text-center mb-4">{author.role}</p>
      
      <div className="w-12 h-px bg-gold-old/20 mb-6 group-hover:w-20 group-hover:bg-gold-old/50 transition-all duration-500"></div>
      
      <p className="text-xs text-sand-beige/50 font-light leading-relaxed text-center mb-8 flex-grow">
        {author.bio}
      </p>

      <a 
        href={author.link} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="flex items-center gap-2 text-[10px] text-gold-old opacity-40 group-hover:opacity-100 transition-all uppercase tracking-[0.2em] font-bold border-b border-transparent hover:border-gold-old/40 pb-1"
      >
        View Profile <ExternalLink size={12} />
      </a>
    </div>
  );
};

const App: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
    }
  };

  const handleAiConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiMessage.trim()) return;

    setAiLoading(true);
    setAiResponse(null);

    try {
      // Create a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: aiMessage,
        config: {
          systemInstruction: "Você é o Concierge IA da AlphaQubit. Seu tom é extremamente sofisticado, intelectual e minimalista. Você fala sobre computação quântica, inteligência artificial e a interseção entre ciência e arte. Responda em Português de forma elegante, usando termos como 'Entropia', 'Sintetização' e 'Fidelidade'. Mantenha as respostas concisas e profundas.",
          temperature: 0.7,
        },
      });
      // Access text directly from the response object
      setAiResponse(response.text || "A síntese encontrou um vácuo inesperado. Por favor, reformule sua indagação.");
    } catch (error) {
      console.error(error);
      setAiResponse("Houve uma oscilação na matriz de processamento. Tente novamente em um momento de maior estabilidade.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setTimeout(() => {
      setSubscribed(false);
      setEmail("");
    }, 5000);
  };

  return (
    <div className="min-h-screen bg-matte-black text-sand-beige selection:bg-gold-old selection:text-matte-black font-sans">
      
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'bg-matte-black/80 backdrop-blur-xl border-b border-white/5 py-4' : 'bg-transparent py-8'}`}>
        <div className="container mx-auto px-8 flex justify-between items-center">
          <div className="flex items-center gap-4 cursor-pointer group" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-9 h-9 border border-gold-old/30 rounded-full flex items-center justify-center text-gold-old font-serif font-bold text-xl shadow-lg pb-0.5 group-hover:bg-gold-old group-hover:text-matte-black transition-all duration-300">α</div>
            <span className={`font-serif font-bold text-lg tracking-[0.15em] transition-all duration-500 ${scrolled ? 'opacity-100' : 'opacity-0 md:opacity-100'}`}>
              ALPHAQUBIT <span className="font-light text-gold-old/50 ml-1">2024</span>
            </span>
          </div>
          
          <div className="hidden md:flex items-center gap-10 text-[11px] font-bold tracking-[0.2em] text-sand-beige/60">
            <a href="#science" onClick={scrollToSection('science')} className="hover:text-gold-old transition-colors cursor-pointer uppercase">The Science</a>
            <a href="#concierge" onClick={scrollToSection('concierge')} className="hover:text-gold-old transition-colors cursor-pointer uppercase">AI Concierge</a>
            <a href="#dispatch" onClick={scrollToSection('dispatch')} className="hover:text-gold-old transition-colors cursor-pointer uppercase">Dispatch</a>
            <a href="#authors" onClick={scrollToSection('authors')} className="hover:text-gold-old transition-colors cursor-pointer uppercase">Authors</a>
            <a 
              href="https://doi.org/10.1038/s41586-024-08148-8" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="px-6 py-2.5 bg-gold-old text-matte-black rounded-full hover:bg-gold-old/90 transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
            >
              READ PAPER
            </a>
          </div>

          <button className="md:hidden text-gold-old p-2" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="relative h-screen flex items-center justify-center overflow-hidden bg-matte-black">
        <HeroScene />
        <div className="absolute inset-0 z-0 pointer-events-none">
            <div className="absolute inset-0 bg-matte-black/60"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_20%_30%,rgba(15,26,20,0.4)_0%,transparent_50%)]"></div>
            <div className="absolute bottom-0 right-0 w-full h-full bg-[radial-gradient(circle_at_80%_70%,rgba(22,15,26,0.4)_0%,transparent_50%)]"></div>
        </div>

        <div className="relative z-10 container mx-auto px-8 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-block mb-6 px-4 py-1.5 border border-gold-old/20 text-gold-old text-[10px] tracking-[0.4em] uppercase font-bold rounded-full backdrop-blur-sm bg-gold-old/5"
          >
            Nature • Nov 2024
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="font-serif text-6xl md:text-8xl lg:text-9xl font-medium leading-tight mb-10 text-sand-beige"
          >
            AlphaQubit <br/>
            <span className="italic font-normal text-gold-old text-2xl md:text-5xl block mt-6 tracking-wide opacity-80">
              Machine Intelligence for Quantum Correction
            </span>
          </motion.h1>
          
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1 }}
            className="flex justify-center"
          >
             <a href="#introduction" onClick={scrollToSection('introduction')} className="group flex flex-col items-center gap-4 text-[10px] font-bold tracking-[0.3em] text-gold-old/50 hover:text-gold-old transition-all cursor-pointer">
                <span>SCROLL TO EXPLORE</span>
                <span className="p-3 border border-white/10 rounded-full group-hover:border-gold-old/50 group-hover:translate-y-1 transition-all bg-white/5 backdrop-blur-sm">
                    <ArrowDown size={14} />
                </span>
             </a>
          </motion.div>
        </div>
      </header>

      <main>
        {/* Introduction */}
        <section id="introduction" className="py-32 bg-matte-black relative overflow-hidden">
          <div className="container mx-auto px-8 md:px-16 grid grid-cols-1 md:grid-cols-12 gap-16 items-start relative z-10">
            <div className="md:col-span-4">
              <div className="inline-block mb-4 text-[10px] font-bold tracking-[0.3em] text-gold-old/60 uppercase">SYNOPSIS</div>
              <h2 className="font-serif text-5xl mb-8 leading-tight text-gold-old">The Quantum Threshold</h2>
              <div className="w-20 h-px bg-gold-old/30 mb-8"></div>
            </div>
            <div className="md:col-span-8 text-xl text-sand-beige/70 font-light leading-relaxed space-y-8">
              <p>
                <span className="text-7xl float-left mr-4 mt-1 font-serif text-gold-old leading-[1]">Q</span>uantum computation exists in a fragile equilibrium. To achieve practical utility, we must mitigate the stochastic noise inherent in superconducting circuits. The surface code offers a path forward, distributing information across a topological lattice.
              </p>
            </div>
          </div>
        </section>

        {/* The Science: Surface Code */}
        <section id="science" className="py-32 bg-matte-black border-y border-white/5 relative">
            <div className="container mx-auto px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                    <div>
                        <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/5 text-gold-old text-[10px] font-bold tracking-[0.3em] uppercase rounded-full mb-8 border border-white/10">
                            <BookOpen size={14}/> ARCHITECTURE
                        </div>
                        <h2 className="font-serif text-5xl md:text-6xl mb-8 text-sand-beige">The Lattice</h2>
                        <SurfaceCodeDiagram />
                    </div>
                    <div>
                        <TransformerDecoderDiagram />
                    </div>
                </div>
            </div>
        </section>

        {/* AI Concierge Section - Matte Purple */}
        <section id="concierge" className="py-32 bg-matte-purple relative overflow-hidden">
          <ParticleBackground color="#B39359" count={25} />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(179,147,89,0.05)_0%,transparent_70%)] pointer-events-none"></div>
          <div className="container mx-auto px-8 relative z-10">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-16">
                <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-gold-old/10 text-gold-old text-[10px] font-bold tracking-[0.4em] uppercase rounded-full mb-8 border border-gold-old/20">
                  <Sparkles size={14}/> Ontological Synthesizer
                </div>
                <h2 className="font-serif text-5xl md:text-6xl text-sand-beige mb-6">Concierge IA</h2>
                <p className="text-sand-beige/60 font-light text-lg italic">Indague a inteligência sobre os mistérios da correção quântica.</p>
              </div>

              <div className="bg-matte-black/40 backdrop-blur-2xl border border-white/5 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
                <form onSubmit={handleAiConsult} className="relative mb-8 z-10">
                  <input 
                    type="text" 
                    value={aiMessage}
                    onChange={(e) => setAiMessage(e.target.value)}
                    placeholder="Sintetize a relação entre fidelidade e distância de lattice..."
                    className="w-full bg-transparent border-b border-gold-old/20 py-4 px-2 text-sand-beige placeholder:text-sand-beige/20 focus:outline-none focus:border-gold-old transition-colors font-serif text-xl"
                  />
                  <button 
                    disabled={aiLoading}
                    className="absolute right-2 bottom-4 text-gold-old hover:scale-110 transition-transform disabled:opacity-30"
                  >
                    {aiLoading ? <Loader2 className="animate-spin" /> : <Send size={24} />}
                  </button>
                </form>

                <AnimatePresence mode="wait">
                  {aiResponse && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="p-8 border-l-2 border-gold-old/30 bg-gold-old/5 rounded-r-2xl z-10 relative"
                    >
                      <div className="text-[10px] font-bold text-gold-old uppercase tracking-[0.3em] mb-4">A Resposta do Concierge</div>
                      <p className="font-serif text-xl text-sand-beige/90 leading-relaxed italic">
                        "{aiResponse}"
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="py-32 bg-matte-black">
            <div className="container mx-auto px-8">
                <PerformanceMetricDiagram />
            </div>
        </section>

        {/* Newsletter Section - Matte Green */}
        <section id="dispatch" className="py-32 bg-matte-green border-y border-white/5 relative">
          <div className="container mx-auto px-8 relative z-10">
            <div className="flex flex-col md:flex-row items-center justify-between gap-16 p-12 md:p-20 bg-matte-black/20 border border-gold-old/10 rounded-[3rem] backdrop-blur-md">
              <div className="max-w-xl">
                <div className="text-gold-old text-[10px] font-bold tracking-[0.4em] uppercase mb-4">A Curadoria</div>
                <h2 className="font-serif text-5xl text-sand-beige mb-6 leading-tight">Scientific <br/> Dispatch</h2>
                <p className="text-sand-beige/50 font-light text-lg">
                  Subscreva para receber as crônicas da vanguarda quântica. Uma intersecção curada entre a arte da precisão e a ciência do amanhã.
                </p>
              </div>
              <div className="w-full max-w-md">
                <div className="relative group">
                  <AnimatePresence mode="wait">
                    {!subscribed ? (
                      <motion.form 
                        key="sub-form"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0, y: -20 }}
                        onSubmit={handleSubscribe}
                      >
                        <input 
                          type="email" 
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="SEU EMAIL INSTITUCIONAL"
                          className="w-full bg-transparent border-b border-sand-beige/20 py-5 text-[11px] font-bold tracking-[0.3em] text-sand-beige focus:outline-none focus:border-gold-old transition-all uppercase placeholder:text-sand-beige/20"
                        />
                        <button 
                          type="submit"
                          className="mt-8 px-10 py-4 bg-gold-old text-matte-black text-[11px] font-bold tracking-[0.3em] uppercase rounded-full hover:bg-white transition-all shadow-xl"
                        >
                          PARTICIPAR DO COLETIVO
                        </button>
                      </motion.form>
                    ) : (
                      <motion.div 
                        key="sub-success"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center py-10"
                      >
                        <CheckCircle size={48} className="text-gold-old mb-4" />
                        <h4 className="font-serif text-2xl text-sand-beige mb-2">Bem-vindo à Órbita</h4>
                        <p className="text-[10px] font-bold tracking-[0.2em] text-gold-old/60 uppercase">Inscrição Confirmada</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <p className="mt-6 text-[9px] text-sand-beige/20 uppercase tracking-widest text-center md:text-left">
                  Respeitamos sua entropia digital. Sem spam, apenas conhecimento puro.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Authors Section */}
        <section id="authors" className="py-32 bg-matte-black border-t border-white/5 relative overflow-hidden">
           <div className="container mx-auto px-8 relative z-10">
                <div className="text-center mb-24">
                    <div className="inline-block mb-4 text-[10px] font-bold tracking-[0.3em] text-gold-old/60 uppercase">RESEARCH COLLECTIVE</div>
                    <h2 className="font-serif text-5xl md:text-6xl mb-6 text-sand-beige">The Minds Behind α</h2>
                    <p className="text-sand-beige/30 uppercase tracking-[0.2em] text-[10px]">A cross-disciplinary collaboration between Google DeepMind and Google Quantum AI.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 justify-items-center">
                    {AUTHOR_DATA.map((author, index) => (
                      <AuthorCard key={index} author={author} />
                    ))}
                </div>
           </div>
        </section>

      </main>

      <footer className="bg-matte-black border-t border-white/5 py-24 relative overflow-hidden">
        <div className="container mx-auto px-8 flex flex-col md:flex-row justify-between items-center gap-12 relative z-10">
            <div className="text-center md:text-left">
                <div className="text-gold-old font-serif font-bold text-3xl mb-4 tracking-wider">AlphaQubit</div>
                <p className="text-sand-beige/30 text-xs tracking-widest uppercase">Learning high-accuracy error decoding for quantum processors</p>
            </div>
            <div className="flex gap-8 text-sand-beige/40 text-[10px] font-bold tracking-[0.3em] uppercase">
                <a href="#" className="hover:text-gold-old transition-colors">Privacy</a>
                <a href="#" className="hover:text-gold-old transition-colors">Terms</a>
                <a href="#" className="hover:text-gold-old transition-colors">Contact</a>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
