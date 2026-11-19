import React, { useState, useEffect } from 'react';
import { Search, Star, ArrowLeft, Tv, Users, Clapperboard, Calendar, Clock, MonitorPlay, X, Trophy, Flame, Sparkles } from 'lucide-react';

// --- API Helpers ---
const API_BASE = 'https://api.tvmaze.com';

const fetchSearchResults = async (query) => {
  const res = await fetch(`${API_BASE}/search/shows?q=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error('Failed to fetch search results');
  const data = await res.json();
  return data.map(item => item.show);
};

const fetchPopularShows = async () => {
  const res = await fetch(`${API_BASE}/shows`);
  if (!res.ok) throw new Error('Failed to fetch popular shows');
  const data = await res.json();
  return data; // Return full list to slice for trending/recommended
};

const fetchShowDetails = async (id) => {
  const res = await fetch(`${API_BASE}/shows/${id}?embed[]=episodes&embed[]=cast`);
  if (!res.ok) throw new Error('Failed to fetch show details');
  return await res.json();
};

const fetchSimilarShows = async (genres, currentId) => {
  const res = await fetch(`${API_BASE}/shows`);
  if (!res.ok) throw new Error('Failed to fetch similar shows');
  const data = await res.json();
  
  if (!genres || genres.length === 0) return data.slice(0, 6).filter(s => s.id !== currentId);
  
  const similar = data.filter(show => 
    show.id !== currentId && 
    show.genres && 
    show.genres.some(g => genres.includes(g))
  );
  
  similar.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
  return similar.slice(0, 6);
};

const generateMockAwards = (rating, genres) => {
  const score = rating?.average || 0;
  const awards = [];
  if (score >= 8.8) awards.push("Primetime Emmy Award for Outstanding Series");
  if (score >= 8.5) awards.push("Golden Globe Award for Best Television Series");
  if (score >= 8.0) awards.push("Critics' Choice Television Award");
  if (genres?.includes("Drama") && score >= 7.5) awards.push("Screen Actors Guild Award for Outstanding Ensemble in a Drama");
  if (genres?.includes("Comedy") && score >= 7.5) awards.push("Screen Actors Guild Award for Outstanding Ensemble in a Comedy");
  if (awards.length === 0) awards.push("People's Choice Award Nominee");
  return awards;
};

// --- Components ---

const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-20 text-emerald-400">
    <div className="w-12 h-12 border-4 border-emerald-900/30 border-t-emerald-400 rounded-full animate-spin mb-4"></div>
    <p className="text-lg font-medium animate-pulse text-gray-300">{text}</p>
  </div>
);

const ShowCard = ({ show, onClick }) => {
  const placeholderImg = "https://via.placeholder.com/210x295/1f2937/9ca3af?text=No+Image";
  const image = show.image?.medium || placeholderImg;
  const rating = show.rating?.average || "N/A";

  return (
    <div 
      onClick={() => onClick(show.id)}
      className="group bg-[#161b22] rounded-2xl border border-gray-800 overflow-hidden cursor-pointer transition-all duration-500 ease-out hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(16,185,129,0.15)] hover:border-emerald-500/30 flex flex-col h-full"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-gray-900">
        <img 
          src={image} 
          alt={show.name} 
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 opacity-90 group-hover:opacity-100"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#161b22] via-transparent to-transparent opacity-80" />
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-gray-100 font-bold px-2.5 py-1.5 rounded-lg text-sm flex items-center border border-white/10 shadow-lg">
          <Star className="w-4 h-4 text-emerald-400 mr-1.5 fill-current" />
          {rating}
        </div>
      </div>
      <div className="p-5 flex-grow flex flex-col z-10 -mt-6">
        <h3 className="font-bold text-lg text-gray-100 line-clamp-1 mb-1.5 group-hover:text-emerald-400 transition-colors">
          {show.name}
        </h3>
        <div className="text-sm text-gray-400 mb-4 flex items-center gap-2">
          {show.network ? show.network.name : (show.webChannel ? show.webChannel.name : 'Web')}
          {show.premiered && <span>• {show.premiered.substring(0, 4)}</span>}
        </div>
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {show.genres?.slice(0, 2).map(genre => (
            <span key={genre} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs px-2.5 py-1 rounded-full font-medium">
              {genre}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

const ShowDetails = ({ showId, onBack, onShowSelect }) => {
  const [show, setShow] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('episodes');

  useEffect(() => {
    const loadDetails = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchShowDetails(showId);
        setShow(data);
        const similarData = await fetchSimilarShows(data.genres, data.id);
        setSimilar(similarData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadDetails();
    window.scrollTo(0, 0);
  }, [showId]);

  if (loading) return <LoadingSpinner text="Summoning details..." />;
  if (error) return <div className="text-center py-20 text-red-400">Error: {error}</div>;
  if (!show) return null;

  const episodes = show._embedded?.episodes || [];
  const cast = show._embedded?.cast || [];
  const awards = generateMockAwards(show.rating, show.genres);
  
  const seasons = episodes.reduce((acc, ep) => {
    if (!acc[ep.season]) acc[ep.season] = [];
    acc[ep.season].push(ep);
    return acc;
  }, {});

  return (
    <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <button 
          onClick={onBack}
          className="flex items-center text-gray-400 hover:text-emerald-400 transition-colors font-medium group bg-gray-900/50 px-4 py-2 rounded-full border border-gray-800 hover:border-emerald-500/30 w-max"
        >
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1.5 transition-transform" />
          Back to Browse
        </button>
      </div>

      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#10141a] to-[#0a0c10] border-b border-gray-800 z-0"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16 flex flex-col md:flex-row gap-10 relative z-10">
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <div className="relative rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-gray-800 group">
              <img 
                src={show.image?.original || show.image?.medium || "https://via.placeholder.com/400x600/1f2937/9ca3af?text=No+Image"} 
                alt={show.name}
                className="w-64 md:w-80 object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl pointer-events-none"></div>
            </div>
          </div>
          
          <div className="flex flex-col justify-center flex-grow">
            <div className="flex flex-wrap gap-2 mb-4">
              {show.genres?.map(g => (
                <span key={g} className="bg-gray-800/80 backdrop-blur border border-gray-700 text-gray-300 text-sm px-3.5 py-1 rounded-full font-medium tracking-wide">
                  {g}
                </span>
              ))}
            </div>
            
            <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-6 drop-shadow-sm tracking-tight">{show.name}</h1>
            
            <div className="flex flex-wrap items-center gap-6 text-gray-300 mb-8 font-medium">
              <div className="flex items-center bg-gray-900 px-4 py-2 rounded-xl border border-gray-800 shadow-inner">
                <Star className="w-5 h-5 mr-2 text-emerald-400 fill-current" />
                <span className="text-xl font-bold text-white">{show.rating?.average || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <MonitorPlay className="w-5 h-5 mr-2 text-blue-400" />
                {show.network?.name || show.webChannel?.name || 'Web'}
              </div>
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-gray-500" />
                {show.status} ({show.premiered?.substring(0,4) || 'TBA'})
              </div>
              {show.averageRuntime && (
                <div className="flex items-center">
                  <Clock className="w-5 h-5 mr-2 text-emerald-500/70" />
                  {show.averageRuntime} min
                </div>
              )}
            </div>

            <div 
              className="prose prose-invert prose-lg max-w-none text-gray-400 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: show.summary || "No summary available." }}
            />
            
            {show.officialSite && (
              <div className="mt-8">
                 <a href={show.officialSite} target="_blank" rel="noreferrer" className="inline-flex items-center bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-xl transition-all duration-300 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] transform hover:-translate-y-1">
                    Visit Official Site
                 </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs & Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="flex border-b border-gray-800 mb-8 overflow-x-auto hide-scrollbar">
          {['episodes', 'cast', 'awards'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex items-center whitespace-nowrap py-4 px-8 font-semibold border-b-2 transition-all duration-300 capitalize ${activeTab === tab ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-gray-800/30'}`}
            >
              {tab === 'episodes' && <Clapperboard className="w-5 h-5 mr-2" />}
              {tab === 'cast' && <Users className="w-5 h-5 mr-2" />}
              {tab === 'awards' && <Trophy className="w-5 h-5 mr-2" />}
              {tab} {tab === 'episodes' && `(${episodes.length})`} {tab === 'cast' && `(${cast.length})`}
            </button>
          ))}
        </div>

        <div className="min-h-[400px]">
          {/* Episodes Tab */}
          {activeTab === 'episodes' && (
            <div className="space-y-10 animate-in fade-in duration-500">
              {Object.keys(seasons).length === 0 ? (
                <p className="text-gray-500 italic">No episode data available.</p>
              ) : (
                Object.keys(seasons).sort((a,b)=>Number(b)-Number(a)).map(season => (
                  <div key={season} className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-100 mb-6 flex items-center">
                      <span className="bg-gray-800 text-emerald-400 px-4 py-1.5 rounded-lg border border-gray-700 shadow-sm text-sm mr-4 tracking-wider uppercase">Season {season}</span>
                    </h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {seasons[season].map(ep => (
                        <div key={ep.id} className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-[#161b22] border border-gray-800 hover:border-gray-600 transition-colors">
                          <img 
                            src={ep.image?.medium || "https://via.placeholder.com/250x140/1f2937/9ca3af?text=No+Image"} 
                            alt={ep.name}
                            className="w-full sm:w-40 h-24 object-cover rounded-xl flex-shrink-0 bg-gray-900"
                          />
                          <div className="flex-grow min-w-0 flex flex-col justify-center">
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <h4 className="font-bold text-gray-200 truncate" title={ep.name}>
                                {ep.number}. {ep.name}
                              </h4>
                              <span className="text-xs font-mono text-emerald-500/70 bg-emerald-500/10 px-2 py-0.5 rounded">{ep.airdate || 'TBA'}</span>
                            </div>
                            <div 
                              className="text-sm text-gray-500 line-clamp-2 mt-1 leading-snug"
                              dangerouslySetInnerHTML={{ __html: ep.summary || 'No summary available.' }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Cast Tab */}
          {activeTab === 'cast' && (
            <div className="animate-in fade-in duration-500">
              {cast.length === 0 ? (
                <p className="text-gray-500 italic">No cast data available.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
                  {cast.map((item, idx) => (
                    <div key={`${item.person.id}-${idx}`} className="text-center group">
                      <div className="relative mb-4 mx-auto w-28 h-28 overflow-hidden rounded-full border-2 border-gray-800 group-hover:border-emerald-500 transition-all duration-500 shadow-lg group-hover:shadow-emerald-500/20 bg-gray-900">
                        <img 
                          src={item.person.image?.medium || "https://via.placeholder.com/210x295/1f2937/9ca3af?text=No+Photo"} 
                          alt={item.person.name}
                          className="w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-700"
                        />
                      </div>
                      <h4 className="font-bold text-gray-200 text-sm leading-tight group-hover:text-emerald-400 transition-colors">{item.person.name}</h4>
                      <p className="text-xs text-gray-500 mt-1.5">{item.character.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Awards Tab */}
          {activeTab === 'awards' && (
            <div className="animate-in fade-in duration-500">
              <div className="bg-[#161b22] border border-gray-800 rounded-2xl p-8 lg:p-12 max-w-3xl mx-auto">
                <div className="flex items-center justify-center mb-8">
                   <div className="p-4 bg-yellow-500/10 rounded-full border border-yellow-500/20 text-yellow-500">
                      <Trophy className="w-10 h-10" />
                   </div>
                </div>
                <h3 className="text-2xl font-bold text-center text-gray-100 mb-8">Recognitions & Awards</h3>
                <ul className="space-y-4">
                  {awards.map((award, idx) => (
                    <li key={idx} className="flex items-center p-4 bg-gray-900/50 rounded-xl border border-gray-800 text-gray-300">
                      <Sparkles className="w-5 h-5 text-yellow-500/70 mr-4 flex-shrink-0" />
                      <span className="font-medium text-lg">{award}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Similar Shows */}
      {similar.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
          <div className="flex items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-100 flex items-center">
              <Tv className="w-6 h-6 mr-3 text-blue-500" />
              Similar Shows
            </h2>
            <div className="flex-grow ml-6 h-px bg-gradient-to-r from-gray-800 to-transparent"></div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {similar.map(simShow => (
              <ShowCard key={simShow.id} show={simShow} onClick={onShowSelect} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [trendingShows, setTrendingShows] = useState([]);
  const [recommendedShows, setRecommendedShows] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        const popular = await fetchPopularShows();
        setTrendingShows(popular.slice(0, 12));
        setRecommendedShows(popular.slice(12, 24));
      } catch (err) {
        setError('Could not load initial shows.');
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    setHasSearched(true);
    setSelectedShowId(null);

    try {
      const results = await fetchSearchResults(query);
      setSearchResults(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setHasSearched(false);
    setSelectedShowId(null);
    setSearchResults([]);
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] font-sans text-gray-200 selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Header */}
      <header className="bg-[#0a0c10]/80 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-800 shadow-2xl shadow-black/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-all">
          
          <div 
            className="flex items-center gap-3 text-white cursor-pointer group"
            onClick={() => {
              setSelectedShowId(null);
              if (hasSearched) clearSearch();
            }}
          >
            <div className="bg-gradient-to-br from-emerald-400 to-blue-500 p-2.5 rounded-xl shadow-lg shadow-emerald-500/20 group-hover:shadow-emerald-500/40 transition-all duration-300 transform group-hover:scale-105">
              <Tv className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">Tracker<span className="text-emerald-400">.io</span></span>
          </div>

          <form onSubmit={handleSearch} className="w-full md:w-auto flex-grow max-w-lg relative group">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Search for shows, series, episodes..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-[#161b22] text-gray-100 placeholder-gray-500 border border-gray-700 focus:outline-none focus:bg-[#1a1f27] focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all shadow-inner"
              />
              <Search className={`w-5 h-5 absolute left-4 pointer-events-none transition-colors duration-300 ${query ? 'text-emerald-400' : 'text-gray-500 group-focus-within:text-gray-400'}`} />
              
              {query && (
                <button 
                  type="button" 
                  onClick={clearSearch}
                  className="absolute right-4 p-1 text-gray-500 hover:text-gray-300 hover:bg-gray-800 rounded-full transition-colors focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="min-h-[calc(100vh-80px)] pb-12">
        {selectedShowId ? (
          <ShowDetails 
            showId={selectedShowId} 
            onBack={() => setSelectedShowId(null)} 
            onShowSelect={setSelectedShowId}
          />
        ) : hasSearched ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-3xl font-bold text-gray-100 flex items-center">
                <Search className="w-7 h-7 mr-3 text-emerald-400" />
                Results for "{query}"
              </h1>
              <button 
                onClick={clearSearch}
                className="text-sm font-medium text-gray-400 hover:text-emerald-400 transition-colors border border-gray-800 hover:border-emerald-500/30 px-4 py-2 rounded-full bg-[#161b22]"
              >
                Clear Search
              </button>
            </div>

            {loading ? (
              <LoadingSpinner text="Searching the database..." />
            ) : error ? (
              <div className="bg-red-900/20 text-red-400 p-6 rounded-2xl border border-red-900/50 text-center">
                {error}
              </div>
            ) : searchResults.length === 0 ? (
              <div className="text-center py-32 flex flex-col items-center">
                <div className="bg-gray-900 p-8 rounded-full mb-6 border border-gray-800">
                  <Search className="w-12 h-12 text-gray-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-300 mb-2">No shows found</h3>
                <p className="text-gray-500">Try adjusting your search terms or check spelling.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {searchResults.map((show) => (
                  <ShowCard key={show.id} show={show} onClick={setSelectedShowId} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16 animate-in fade-in duration-700">
            
            {loading ? (
              <LoadingSpinner text="Curating your dashboard..." />
            ) : error ? (
              <div className="text-center text-red-400">{error}</div>
            ) : (
              <>
                {/* Trending Section */}
                <section>
                  <div className="flex items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-100 flex items-center">
                      <Flame className="w-7 h-7 mr-3 text-red-500" />
                      Trending Now
                    </h2>
                    <div className="flex-grow ml-6 h-px bg-gradient-to-r from-gray-800 to-transparent"></div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {trendingShows.map((show) => (
                      <ShowCard key={show.id} show={show} onClick={setSelectedShowId} />
                    ))}
                  </div>
                </section>

                {/* Recommended Section */}
                <section>
                  <div className="flex items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-100 flex items-center">
                      <Sparkles className="w-7 h-7 mr-3 text-blue-400" />
                      Recommended for You
                    </h2>
                    <div className="flex-grow ml-6 h-px bg-gradient-to-r from-gray-800 to-transparent"></div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
                    {recommendedShows.map((show) => (
                      <ShowCard key={show.id} show={show} onClick={setSelectedShowId} />
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-[#050608] border-t border-gray-900 text-gray-600 py-10 text-center text-sm mt-auto relative z-10">
        <p className="mb-2">© {new Date().getFullYear()} Tracker.io. Premium Dark Mode Edition.</p>
        <p>Data provided by <a href="https://www.tvmaze.com/" className="text-emerald-500/70 hover:text-emerald-400 transition-colors">TVmaze API</a>.</p>
      </footer>
    </div>
  );
}