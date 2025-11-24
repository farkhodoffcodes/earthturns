import React, { useState, useEffect, useRef } from 'react';
import { Timeline } from './components/Timeline';
import { StatsPanel } from './components/StatsPanel';
import { Globe } from './components/Globe';
import { EarthStats, TIMELINE_YEARS, Scenario } from './types';
import { fetchEarthData } from './services/geminiService';
import { Play, Pause, ChevronRight, Menu, Info, Radio } from 'lucide-react';

const INITIAL_STATS: EarthStats = {
  year: 2025,
  tempAnomaly: 1.1,
  co2Level: 420,
  forestCover: -150,
  oceanHealth: 65,
  population: 8.0,
  summary: "The tipping point. Choices made today ripple through eternity."
};

const SCENARIOS: { id: Scenario; label: string; color: string; description: string }[] = [
  { id: 'optimistic', label: 'Green Renaissance', color: 'bg-green-500', description: 'Global cooperation & restoration' },
  { id: 'business', label: 'Business as Usual', color: 'bg-blue-500', description: 'Current policies continue' },
  { id: 'pessimistic', label: 'Ecological Collapse', color: 'bg-red-600', description: 'Resource scarcity & conflict' },
];

const App: React.FC = () => {
  const [currentYear, setCurrentYear] = useState<number>(2025);
  const [scenario, setScenario] = useState<Scenario>('business');
  const [stats, setStats] = useState<EarthStats>(INITIAL_STATS);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  
  // Cache for chart history
  const [history, setHistory] = useState<EarthStats[]>([INITIAL_STATS]);

  // Debounce ref for API calls
  const debounceTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    handleYearChange(currentYear, scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Initial load

  const handleYearChange = async (year: number, activeScenario: Scenario) => {
    // Clear existing timeout
    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    setIsLoading(true);

    debounceTimeout.current = setTimeout(async () => {
      const data = await fetchEarthData(year, activeScenario);
      setStats(data);
      
      setHistory(prev => {
        // Keep history sorted and unique
        const newHistory = [...prev.filter(h => h.year !== year), data];
        return newHistory.sort((a, b) => a.year - b.year);
      });

      setIsLoading(false);
    }, 300); // 300ms debounce
  };

  const onTimelineChange = (val: number) => {
    setCurrentYear(val);
    handleYearChange(val, scenario);
    if (isPlaying) setIsPlaying(false); // Stop auto-play on manual interaction
  };

  const handleScenarioChange = (newScenario: Scenario) => {
    setScenario(newScenario);
    handleYearChange(currentYear, newScenario);
  };

  // Autoplay logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentYear(prev => {
          if (prev >= TIMELINE_YEARS[TIMELINE_YEARS.length - 1]) {
            setIsPlaying(false);
            return prev;
          }
          const next = prev + 1;
          handleYearChange(next, scenario); 
          return next;
        });
      }, 1500); // Slower interval for better viewing
    }
    return () => clearInterval(interval);
  }, [isPlaying, scenario]);


  return (
    <div className="relative w-full h-screen bg-space text-white overflow-hidden flex flex-col font-sans selection:bg-accent-orange selection:text-white">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-indigo-900/10 via-black to-black z-0 pointer-events-none" />
      <div className="absolute inset-0 z-0 opacity-20" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/stardust.png")' }}></div>
      
      {/* Header */}
      <header className="absolute top-0 w-full z-50 p-6 flex justify-between items-center">
        <button className="glass-panel px-4 py-2 rounded-full flex items-center gap-2 hover:bg-white/10 transition-colors">
          <Menu size={16} />
          <span className="text-xs font-medium uppercase tracking-widest hidden sm:inline">Menu</span>
        </button>

        <h1 className="text-sm font-light tracking-[0.3em] opacity-80 uppercase absolute left-1/2 -translate-x-1/2">Earth Turns</h1>

        <button className="glass-panel px-6 py-2 rounded-full flex items-center gap-2 hover:bg-white/10 transition-colors group">
          <span className="text-xs font-medium uppercase tracking-widest hidden sm:inline">Join the Movement</span>
          <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 flex items-center justify-center">
        
        {/* Left Side: Context */}
        <div className="absolute left-6 md:left-12 lg:left-16 top-1/2 -translate-y-1/2 max-w-xs z-30 hidden lg:block">
           <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-accent-orange backdrop-blur-xl transition-all duration-500">
             <div className="flex justify-between items-baseline mb-2">
                <h2 className="text-4xl font-bold flex items-center gap-2 font-mono">
                  {currentYear}
                  {isLoading && <span className="w-2 h-2 bg-white rounded-full animate-ping" />}
                </h2>
                <span className="text-[10px] uppercase opacity-50 tracking-wider">Analysis</span>
             </div>
             
             <p className={`text-sm text-gray-300 leading-relaxed transition-opacity duration-500 ${isLoading ? 'opacity-50' : 'opacity-100'}`}>
               {stats.summary}
             </p>
           </div>
           
           {/* Scenario Control (Radio) */}
           {currentYear > 2025 && (
             <div className="mt-6 glass-panel p-5 rounded-2xl animate-float">
                <div className="flex items-center gap-2 mb-4 text-gray-400">
                  <Radio size={14} />
                  <span className="text-[10px] uppercase tracking-widest font-semibold">Select Age Situation</span>
                </div>
                <div className="flex flex-col gap-3">
                   {SCENARIOS.map((s) => (
                     <label key={s.id} className="group flex items-start gap-3 cursor-pointer relative">
                        <input 
                           type="radio" 
                           name="scenario" 
                           value={s.id}
                           checked={scenario === s.id}
                           onChange={() => handleScenarioChange(s.id)}
                           className="peer sr-only"
                        />
                        {/* Custom Radio Circle */}
                        <div className={`mt-0.5 w-4 h-4 rounded-full border border-white/20 flex-shrink-0 flex items-center justify-center transition-all peer-checked:border-white peer-checked:shadow-[0_0_10px_rgba(255,255,255,0.3)]`}>
                           <div className={`w-2 h-2 rounded-full ${s.color} transition-all scale-0 peer-checked:scale-100`} />
                        </div>
                        
                        <div className="flex flex-col">
                           <span className="text-xs font-medium text-gray-300 peer-checked:text-white transition-colors">
                              {s.label}
                           </span>
                           <span className="text-[10px] text-gray-600 h-0 overflow-hidden group-hover:h-auto group-hover:text-gray-400 peer-checked:h-auto peer-checked:text-gray-500 transition-all duration-300">
                              {s.description}
                           </span>
                        </div>
                     </label>
                   ))}
                </div>
             </div>
           )}
        </div>

        {/* Center: Globe */}
        <div className="transform scale-90 md:scale-100 transition-transform duration-1000 relative">
           <Globe year={currentYear} />
        </div>

        {/* Right Side: Stats Panel */}
        <div className="absolute right-6 md:right-12 lg:right-16 top-1/2 -translate-y-1/2 z-30 hidden md:block">
           <StatsPanel stats={stats} historicalData={history} />
        </div>

        {/* Mobile Scenario Control (Visible only on mobile/tablet if needed, or repurposed) */}
        {currentYear > 2025 && (
            <div className="lg:hidden absolute bottom-32 left-0 right-0 px-6 flex justify-center z-40">
                <div className="glass-panel p-3 rounded-xl flex gap-4 overflow-x-auto max-w-full">
                     {SCENARIOS.map((s) => (
                         <button 
                            key={s.id}
                            onClick={() => handleScenarioChange(s.id)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors border ${scenario === s.id ? 'bg-white/10 border-white/50' : 'border-transparent hover:bg-white/5'}`}
                         >
                            <div className={`w-2 h-2 rounded-full ${s.color}`} />
                            <span className="text-xs">{s.label}</span>
                         </button>
                     ))}
                </div>
            </div>
        )}

        {/* Main Title Overlay */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none z-20 mix-blend-overlay">
           <h1 className="text-[15vw] font-bold tracking-tighter opacity-10 select-none whitespace-nowrap blur-sm">
             {currentYear}
           </h1>
        </div>

      </main>

      {/* Footer / Timeline */}
      <footer className="relative z-40 pb-8 pt-12 bg-gradient-to-t from-black via-black/90 to-transparent">
        
        {/* Playback Controls & Stats */}
        <div className="flex justify-center items-center gap-6 mb-4">
           {/* CO2 */}
           <div className="hidden md:flex flex-col items-end opacity-70">
              <span className="text-xl font-mono">{stats.co2Level}</span>
              <span className="text-[8px] uppercase tracking-widest text-gray-500">PPM CO2</span>
           </div>

           {/* Play Button */}
           <button 
             onClick={() => setIsPlaying(!isPlaying)}
             className={`w-12 h-12 rounded-full border border-white/20 flex items-center justify-center transition-all hover:scale-105 hover:bg-white/10 active:scale-95 ${isPlaying ? 'shadow-[0_0_20px_rgba(255,255,255,0.2)] bg-white/5' : ''}`}
           >
             {isPlaying ? <Pause size={20} fill="white" /> : <Play size={20} fill="white" className="ml-1" />}
           </button>

           {/* Pop */}
           <div className="hidden md:flex flex-col items-start opacity-70">
              <span className="text-xl font-mono">{stats.population}B</span>
              <span className="text-[8px] uppercase tracking-widest text-gray-500">Humans</span>
           </div>
        </div>

        <Timeline currentYear={currentYear} onChange={onTimelineChange} />
        
        {/* Timeline Labels */}
        <div className="flex justify-between px-8 text-[10px] text-gray-600 uppercase tracking-widest max-w-5xl mx-auto mt-2 font-mono">
           <span>1990</span>
           <span className="text-accent-orange">2025 (Present)</span>
           <span>2080</span>
        </div>
      </footer>
    </div>
  );
};

export default App;