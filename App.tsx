
import React, { useState, useEffect, useRef } from 'react';
import { analyzeLetterboxdProfile } from './services/geminiService';
import { AnalysisResult } from './types';

declare global {
  interface Window {
    gtag?: (command: string, action: string, params?: object) => void;
  }
}

const App: React.FC = () => {
  const [username, setUsername] = useState('');
  const [location, setLocation] = useState('');
  const [recCount, setRecCount] = useState(5);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProjectsDropdownOpen, setIsProjectsDropdownOpen] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const steps = [
    "Locating profile...",
    "Scanning watched history...",
    "Comparing ratings...",
    "Locating official posters...",
    "Checking stream providers...",
    "Validating final selection..."
  ];

  useEffect(() => {
    let interval: number;
    if (loading) {
      setLoadingStep(0);
      interval = window.setInterval(() => {
        setLoadingStep((prev) => (prev < steps.length - 1 ? prev + 1 : prev));
      }, 700);
    }
    return () => clearInterval(interval);
  }, [loading]);

  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [result]);

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          const data = await res.json();
          setLocation(data.address.country || "Worldwide");
          setLocationConfirmed(true);
        } catch (e) {
          setError("Location lookup failed.");
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false)
    );
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysis = await analyzeLetterboxdProfile(username, location || 'Worldwide', recCount);
      setResult(analysis);
      
      // Google Analytics Event Tracking
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_gems', {
          'username': username,
          'count': recCount,
          'location': location || 'unknown'
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const projectItems = [
    { label: 'Gems', href: 'https://gems.spratt.co', icon: 'fa-gem', active: true },
    { label: 'Maps', href: 'https://maps.spratt.co/', icon: 'fa-map-location-dot' },
    { label: 'Timeline', href: 'https://timeline.spratt.co', icon: 'fa-hourglass' },
  ];

  const mainNavItems = [
    { label: 'About', href: 'https://james.spratt.co/about', icon: 'fa-user' },
    { label: 'Blog', href: 'https://james.spratt.co/', icon: 'fa-newspaper' },
    { label: 'Contact', href: 'https://james.spratt.co/contact/', icon: 'fa-envelope' },
    { label: 'Shop', href: 'https://spratt.co', icon: 'fa-basket-shopping' },
  ];

  const socialLinks = [
    { icon: 'fa-brands fa-letterboxd', href: 'https://letterboxd.com/jamesspratt' },
    { icon: 'fa-brands fa-x-twitter', href: 'https://x.com/jamesspratt' },
    { icon: 'fa-brands fa-instagram', href: 'https://instagram.com/jamesspratt0' },
    { icon: 'fa-brands fa-facebook', href: 'https://facebook.com/jamesspratt' },
    { icon: 'fa-brands fa-youtube', href: 'https://youtube.com/@jamesspratt' },
    { icon: 'fa-brands fa-linkedin', href: 'https://linkedin.com/in/jamesspratt' },
    { icon: 'fa-brands fa-soundcloud', href: 'https://soundcloud.com/jamesspratt' },
    { icon: 'fa-solid fa-rss', href: 'https://feeds.feedburner.com/jamesspratt/' },
  ];

  return (
    <div className="min-h-screen bg-[#14181c] text-white selection:bg-[#00e054] selection:text-black font-sans flex flex-col overflow-x-hidden">
      <nav className="sticky top-0 z-50 bg-[#14181c]/95 backdrop-blur-md border-b border-white/5 h-12 md:h-14 w-full">
        <div className="w-full px-4 md:px-8 h-full flex items-center justify-between">
          <div className="flex items-center gap-4 h-full">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-1.5 items-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff8000] z-10"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#00e054] z-20 mix-blend-screen"></div>
                <div className="w-2.5 h-2.5 rounded-full bg-[#40bcf4] z-10 mix-blend-screen"></div>
              </div>
              <a href="https://gems.spratt.co" className="font-bold tracking-tighter text-sm md:text-base hover:text-[#00e054] transition-colors whitespace-nowrap text-[#00e054]">
                Unwatched Gems
              </a>
            </div>

            <div className="hidden md:flex items-center gap-4 border-l border-white/10 pl-4 h-full py-4">
              {/* About, Blog, and Contact */}
              {mainNavItems.slice(0, 3).map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-[11px] font-black uppercase tracking-[0.2em] transition-colors flex items-center gap-2 text-[#99aabb] hover:text-white px-2"
                >
                  <i className={`fa-solid ${item.icon} text-[9px]`}></i>
                  {item.label}
                </a>
              ))}

              {/* Projects Dropdown (Placed before Shop) */}
              <div 
                className="relative h-full flex items-center"
                onMouseEnter={() => setIsProjectsDropdownOpen(true)}
                onMouseLeave={() => setIsProjectsDropdownOpen(false)}
              >
                <button className="text-[11px] font-black uppercase tracking-[0.2em] transition-colors flex items-center gap-2 text-[#99aabb] hover:text-white h-full px-2">
                  <i className="fa-solid fa-folder-open text-[9px]"></i>
                  Projects
                  <i className={`fa-solid fa-chevron-down text-[7px] transition-transform ${isProjectsDropdownOpen ? 'rotate-180' : ''}`}></i>
                </button>
                
                {isProjectsDropdownOpen && (
                  <div className="absolute top-full left-0 bg-[#192028] border border-white/10 rounded-lg shadow-2xl py-2 min-w-[160px] animate-in fade-in zoom-in-95 duration-150">
                    {projectItems.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        className={`px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.15em] flex items-center gap-3 transition-colors ${
                          item.active ? 'text-[#00e054] bg-white/5' : 'text-[#99aabb] hover:text-white hover:bg-white/5'
                        }`}
                      >
                        <i className={`fa-solid ${item.icon} w-3 text-center`}></i>
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Shop */}
              {mainNavItems.slice(3).map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-[11px] font-black uppercase tracking-[0.2em] transition-colors flex items-center gap-2 text-[#99aabb] hover:text-white px-2"
                >
                  <i className={`fa-solid ${item.icon} text-[9px]`}></i>
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3.5">
            {socialLinks.map((social, i) => (
              <a key={i} href={social.href} target="_blank" className="text-[#99aabb] hover:text-white transition-colors text-lg" title={social.href}>
                <i className={social.icon}></i>
              </a>
            ))}
          </div>

          <button className="md:hidden text-[#99aabb] p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            <i className={`fa-solid ${isMenuOpen ? 'fa-xmark' : 'fa-bars'} text-xl`}></i>
          </button>
        </div>

        {isMenuOpen && (
          <div className="md:hidden bg-[#192028] border-b border-white/10 animate-in slide-in-from-top duration-200 overflow-y-auto max-h-[80vh]">
            <div className="flex flex-col p-6 gap-6">
              <div className="space-y-4">
                {mainNavItems.slice(0, 3).map((item) => (
                  <a key={item.label} href={item.href} className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 text-[#99aabb]" onClick={() => setIsMenuOpen(false)}>
                    <i className={`fa-solid ${item.icon} w-4`}></i>{item.label}
                  </a>
                ))}
              </div>
              <div className="h-px bg-white/5"></div>
              <div className="space-y-4">
                <p className="text-[9px] font-black text-[#667788] uppercase tracking-[0.4em] mb-2">Projects</p>
                {projectItems.map((item) => (
                  <a key={item.label} href={item.href} className={`text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 ${item.active ? 'text-[#00e054]' : 'text-[#99aabb]'}`} onClick={() => setIsMenuOpen(false)}>
                    <i className={`fa-solid ${item.icon} w-4`}></i>{item.label}
                  </a>
                ))}
              </div>
              <div className="h-px bg-white/5"></div>
              <div className="space-y-4">
                {mainNavItems.slice(3).map((item) => (
                  <a key={item.label} href={item.href} className="text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3 text-[#99aabb]" onClick={() => setIsMenuOpen(false)}>
                    <i className={`fa-solid ${item.icon} w-4`}></i>{item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      <main className="flex-1 max-w-7xl mx-auto px-4 w-full flex flex-col justify-center py-4">
        {!result && !loading && (
          <div className="max-w-xl mx-auto w-full space-y-4 animate-in fade-in duration-700">
            <header className="relative text-center py-12">
              <div className="absolute inset-0 flex items-center justify-center -z-10 pointer-events-none opacity-80 blur-[80px]">
                <div className="flex gap-12 md:gap-24">
                  <div className="w-40 h-40 md:w-64 md:h-64 rounded-full bg-[#ff8000]/40 animate-pulse"></div>
                  <div className="w-40 h-40 md:w-64 md:h-64 rounded-full bg-[#00e054]/40 animate-pulse [animation-delay:0.3s]"></div>
                  <div className="w-40 h-40 md:w-64 md:h-64 rounded-full bg-[#40bcf4]/40 animate-pulse [animation-delay:0.6s]"></div>
                </div>
              </div>
              
              <div className="space-y-2 relative flex flex-col items-center">
                <h1 className="text-5xl md:text-8xl font-display font-bold tracking-tighter mix-blend-lighten whitespace-nowrap text-center">
                  Unwatched Gems
                </h1>
                <p className="text-[#99aabb] text-lg font-light text-center">
                  Guarantee your next <span className="text-[#00e054] font-medium border-b border-[#00e054]/20">4.0+ star</span> discovery.
                </p>
              </div>
            </header>

            <form onSubmit={handleAnalyze} className="bg-[#192028]/60 backdrop-blur-xl border border-white/5 rounded-2xl p-8 shadow-2xl space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-[#667788]">Letterboxd Username</label>
                <div className="relative group/input">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. jamesspratt"
                    className="w-full bg-[#24303c]/50 border border-white/5 rounded-xl py-4 pl-6 pr-24 text-2xl focus:outline-none focus:ring-1 focus:ring-[#00e054]/30 transition-all font-medium"
                    required
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 flex -space-x-2 items-center scale-150">
                    <div className="w-4 h-4 rounded-full bg-[#ff8000] z-10"></div>
                    <div className="w-4 h-4 rounded-full bg-[#00e054] z-20 mix-blend-screen"></div>
                    <div className="w-4 h-4 rounded-full bg-[#40bcf4] z-10 mix-blend-screen"></div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-[#667788]">Streaming Region</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. United Kingdom"
                      className="w-full bg-[#24303c]/50 border border-white/5 rounded-xl py-4 px-6 text-xl md:text-2xl focus:outline-none focus:ring-1 focus:ring-[#00e054]/30 transition-all font-medium h-[68px]"
                    />
                  </div>
                  <button 
                    type="button" 
                    onClick={handleLocateMe}
                    className={`px-8 rounded-xl border border-white/5 transition-all flex items-center justify-center h-[68px] ${locationConfirmed ? 'text-[#00e054]' : 'text-[#667788] hover:text-white'}`}
                  >
                    <i className={`fa-solid ${locating ? 'fa-spinner animate-spin' : 'fa-location-dot'} text-xl ${!locating && 'text-[#ff8000]'}`}></i>
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-[0.4em] text-[#667788]">Gems Required</label>
                <div className="flex bg-[#24303c]/50 border border-white/5 rounded-xl p-1 h-12">
                  {[5, 10, 15].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setRecCount(num)}
                      className={`flex-1 rounded-lg text-sm font-bold transition-all ${recCount === num ? 'bg-[#00e054] text-black shadow-lg' : 'text-[#99aabb] hover:text-white'}`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>

              <button disabled={loading} className="w-full py-6 rounded-xl bg-[#00e054] hover:bg-[#00c048] text-black font-black uppercase tracking-[0.1em] text-sm transition-all transform active:scale-[0.98] disabled:opacity-50">
                Discover Gems
              </button>
            </form>
          </div>
        )}

        {loading && (
          <div className="max-w-lg mx-auto w-full text-center py-12 space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-center -space-x-3 scale-150 mb-4">
              <div className="w-8 h-8 rounded-full bg-[#ff8000] animate-pulse"></div>
              <div className="w-8 h-8 rounded-full bg-[#00e054] animate-pulse mix-blend-screen [animation-delay:0.2s]"></div>
              <div className="w-8 h-8 rounded-full bg-[#40bcf4] animate-pulse mix-blend-screen [animation-delay:0.4s]"></div>
            </div>
            <div className="space-y-6">
              <p className="text-[#99aabb] text-2xl font-light italic">{steps[loadingStep]}</p>
              <div className="bg-[#192028] border border-white/5 p-4 rounded-xl inline-block">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#00e054] animate-pulse">Scanning profile history...</p>
              </div>
            </div>
          </div>
        )}

        {result && !loading && (
          <div ref={resultRef} className="space-y-8 py-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex items-center gap-8 justify-center">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/5 max-w-[150px]"></div>
              <h2 className="text-xl font-black uppercase tracking-[0.6em] text-[#00e054]">The Masterpieces</h2>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/5 max-w-[150px]"></div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-8">
              {result.movies.map((movie, i) => (
                <div key={i} className="group bg-[#192028] border border-white/5 rounded-2xl overflow-hidden hover:border-[#00e054]/40 transition-all flex flex-col h-full shadow-2xl relative">
                  <div className="relative aspect-[2/3] w-full bg-[#14181c] overflow-hidden flex items-center justify-center">
                    <img 
                      src={movie.posterUrl} 
                      alt={movie.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => {
                        (e.target as HTMLImageElement).onerror = null;
                        (e.target as HTMLImageElement).style.display = 'none';
                        const parent = (e.target as HTMLImageElement).parentElement;
                        if (parent) {
                          parent.innerHTML = `
                            <div class="flex flex-col items-center justify-center p-6 text-center h-full w-full bg-[#24303c]">
                              <i class="fa-solid fa-film text-4xl mb-4 text-[#667788]"></i>
                              <span class="text-xs font-black uppercase tracking-widest text-[#99aabb]">${movie.title}</span>
                              <span class="text-[10px] text-[#667788] mt-2">${movie.year}</span>
                            </div>
                          `;
                        }
                      }}
                    />
                    <div className="absolute top-3 right-3 bg-black/80 backdrop-blur-md px-2 py-1 rounded border border-white/10 flex items-center gap-1.5 text-[#00e054] font-bold text-xs shadow-xl z-10">
                      <i className="fa-solid fa-star text-[10px]"></i>
                      <span>{movie.averageRating}</span>
                    </div>
                  </div>

                  <div className="p-4 md:p-6 flex-1 flex flex-col space-y-3">
                    <div className="space-y-1">
                      <a href={movie.letterboxdUrl} target="_blank" rel="noreferrer" className="flex items-start gap-2 group/title">
                        <span className="text-base md:text-lg font-bold tracking-tight group-hover/title:text-[#00e054] transition-colors line-clamp-2 leading-tight">
                          {movie.title}
                        </span>
                        <i className="fa-solid fa-arrow-up-right-from-square text-[10px] mt-1.5 text-[#667788] group-hover/title:text-[#00e054] transition-colors"></i>
                      </a>
                      <div className="text-[10px] font-black text-[#667788] uppercase tracking-[0.2em]">
                        {movie.year}
                      </div>
                    </div>
                    
                    <p className="text-[#99aabb] text-xs md:text-sm leading-relaxed line-clamp-3 italic opacity-80">
                      "{movie.synopsis}"
                    </p>
                    
                    <div className="mt-auto pt-4 border-t border-white/5">
                      <div className="flex flex-wrap items-baseline gap-2 font-medium">
                        <span className="text-[#667788] uppercase text-[9px] font-black tracking-[0.2em]">Available:</span>
                        <div className="flex flex-wrap gap-x-2 text-[11px] md:text-xs">
                          {movie.watchLinks && movie.watchLinks.length > 0 ? (
                            movie.watchLinks.map((link, idx) => (
                              <React.Fragment key={idx}>
                                <a href={link.url} target="_blank" rel="noreferrer" className="text-white hover:text-[#00e054] transition-all underline decoration-white/20 hover:decoration-[#00e054] underline-offset-2">
                                  {link.name}
                                </a>
                                {idx < movie.watchLinks.length - 1 && <span className="text-white/20">/</span>}
                              </React.Fragment>
                            ))
                          ) : (
                            <span className="text-[#667788] text-[10px] italic">No local stream found</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="text-center pt-8 md:pt-16">
              <button 
                onClick={() => { setResult(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }} 
                className="group relative inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#99aabb] hover:text-white transition-all py-4 px-10 rounded-full border border-white/10 bg-[#192028] hover:border-[#00e054]/40"
              >
                <i className="fa-solid fa-rotate-right group-hover:rotate-180 transition-transform duration-500"></i>
                Reset Selection
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="mt-auto border-t border-white/5 py-10 px-4 w-full">
        <div className="w-full flex flex-col items-center gap-6 text-center">
          <div className="flex items-center gap-6 mb-2">
            {socialLinks.map((social, i) => (
              <a key={i} href={social.href} target="_blank" className="text-[#99aabb] hover:text-white transition-colors text-xl" title={social.href}>
                <i className={social.icon}></i>
              </a>
            ))}
          </div>
          <div className="flex flex-wrap justify-center items-center gap-x-6 gap-y-3 text-[10px] font-black uppercase tracking-[0.4em] text-[#99aabb]">
            <span>Not affiliated but with respect to <a href="https://letterboxd.com" target="_blank" rel="noreferrer" className="underline hover:text-[#00e054] transition-colors">Letterboxd</a></span>
            <span className="hidden md:block text-white/20">•</span>
            <span>
              A <a href="https://spratt.co" target="_blank" rel="noreferrer" className="text-[#99aabb] hover:text-[#00e054] transition-colors">Spratt.co</a>
              <span className="mx-2 text-white/20">/</span>
              <a href="https://aistudio.google.com" target="_blank" rel="noreferrer" className="text-[#99aabb] hover:text-[#00e054] transition-colors">AI Studio</a> creation
            </span>
          </div>
        </div>
      </footer>

      {error && !loading && (
        <div className="fixed bottom-8 right-8 max-w-sm p-5 bg-[#192028] border border-red-500/30 rounded-2xl text-red-200 text-xs flex gap-4 animate-in slide-in-from-right shadow-2xl backdrop-blur-xl">
          <div className="w-8 h-8 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
            <i className="fa-solid fa-circle-exclamation text-red-500 text-lg"></i>
          </div>
          <div className="space-y-1">
            <p className="font-bold uppercase tracking-widest text-red-500">Error</p>
            <p className="opacity-80 leading-relaxed">{error}</p>
          </div>
          <button onClick={() => setError(null)} className="ml-2 text-white/20 hover:text-white"><i className="fa-solid fa-xmark"></i></button>
        </div>
      )}
    </div>
  );
};

export default App;
