import React, { useState, useEffect } from 'react';
import { Search, Star, ArrowLeft, Tv, Users, Clapperboard, Calendar, Clock, MonitorPlay, ChevronRight, X } from 'lucide-react';
import DOMPurify from 'dompurify';

// --- API Helpers ---
const API_BASE = 'https://api.tvmaze.com';
const sanitizeHtml = (html) => DOMPurify.sanitize(html);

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
  return data.slice(0, 24); // Return first 24 for the initial grid
};

const fetchShowDetails = async (id) => {
  const res = await fetch(`${API_BASE}/shows/${id}?embed[]=episodes&embed[]=cast`);
  if (!res.ok) throw new Error('Failed to fetch show details');
  return await res.json();
};

const fetchSimilarShows = async (genres, currentId) => {
  // TVMaze doesn't have a direct "similar" endpoint. 
  // We'll fetch a batch of shows and filter by matching genres as a simulated feature.
  const res = await fetch(`${API_BASE}/shows`);
  if (!res.ok) throw new Error('Failed to fetch similar shows');
  const data = await res.json();
  
  if (!genres || genres.length === 0) return data.slice(0, 6).filter(s => s.id !== currentId);
  
  const similar = data.filter(show => 
    show.id !== currentId && 
    show.genres && 
    show.genres.some(g => genres.includes(g))
  );
  
  // Sort by rating to show the best similar ones first
  similar.sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0));
  
  return similar.slice(0, 6);
};

// --- Components ---

const LoadingSpinner = ({ text = "Loading..." }) => (
  <div className="flex flex-col items-center justify-center py-20 text-blue-600">
    <div className="w-12 h-12 border-4 border-blue-200 border-t-green-500 rounded-full animate-spin mb-4"></div>
    <p className="text-lg font-medium animate-pulse">{text}</p>
  </div>
);

const ShowCard = ({ show, onClick }) => {
  const placeholderImg = "https://via.placeholder.com/210x295/e2e8f0/475569?text=No+Image";
  const image = show.image?.medium || placeholderImg;
  const rating = show.rating?.average || "N/A";

  return (
    <div 
      onClick={() => onClick(show.id)}
      className="group bg-white rounded-xl shadow-sm hover:shadow-xl border border-green-50 overflow-hidden cursor-pointer transition-all duration-300 transform hover:-translate-y-1 flex flex-col h-full"
    >
      <div className="relative aspect-[2/3] overflow-hidden bg-slate-100">
        <img 
          src={image} 
          alt={show.name} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute top-2 right-2 bg-white/90 backdrop-blur text-blue-900 font-bold px-2 py-1 rounded-md text-sm flex items-center shadow-sm">
          <Star className="w-4 h-4 text-green-500 mr-1 fill-current" />
          {rating}
        </div>
      </div>
      <div className="p-4 flex-grow flex flex-col">
        <h3 className="font-bold text-lg text-slate-800 line-clamp-1 mb-1 group-hover:text-blue-600 transition-colors">
          {show.name}
        </h3>
        <div className="text-sm text-slate-500 mb-2 flex items-center gap-2">
          {show.network ? show.network.name : (show.webChannel ? show.webChannel.name : 'Unknown Network')}
          {show.premiered && <span>• {show.premiered.substring(0, 4)}</span>}
        </div>
        <div className="flex flex-wrap gap-1 mt-auto">
          {show.genres?.slice(0, 2).map(genre => (
            <span key={genre} className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded-full font-medium">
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

  if (loading) return <LoadingSpinner text="Fetching show details..." />;
  if (error) return <div className="text-center py-20 text-red-500">Error: {error}</div>;
  if (!show) return null;

  const episodes = show._embedded?.episodes || [];
  const cast = show._embedded?.cast || [];
  
  // Group episodes by season
  const seasons = episodes.reduce((acc, ep) => {
    if (!acc[ep.season]) acc[ep.season] = [];
    acc[ep.season].push(ep);
    return acc;
  }, {});

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <button 
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-green-600 transition-colors font-medium group"
        >
          <ArrowLeft className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Search
        </button>
      </div>

      {/* Hero Section */}
      <div className="bg-white border-y border-green-100 shadow-sm mb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 flex flex-col md:flex-row gap-8">
          <div className="flex-shrink-0 mx-auto md:mx-0">
            <img 
              src={show.image?.original || show.image?.medium || "https://via.placeholder.com/400x600?text=No+Image"} 
              alt={show.name}
              className="w-64 md:w-80 rounded-2xl shadow-xl border-4 border-white"
            />
          </div>
          
          <div className="flex flex-col justify-center flex-grow">
            <div className="flex flex-wrap gap-2 mb-3">
              {show.genres?.map(g => (
                <span key={g} className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full font-semibold">
                  {g}
                </span>
              ))}
            </div>
            
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4">{show.name}</h1>
            
            <div className="flex flex-wrap items-center gap-6 text-slate-600 mb-6 font-medium">
              <div className="flex items-center text-blue-600 bg-blue-50 px-3 py-1.5 rounded-lg">
                <Star className="w-5 h-5 mr-1.5 fill-current" />
                <span className="text-lg font-bold">{show.rating?.average || "N/A"}</span>
              </div>
              <div className="flex items-center">
                <MonitorPlay className="w-5 h-5 mr-1.5 text-green-500" />
                {show.network?.name || show.webChannel?.name || 'Unknown Network'}
              </div>
              <div className="flex items-center">
                <Calendar className="w-5 h-5 mr-1.5 text-blue-400" />
                {show.status} ({show.premiered?.substring(0,4) || 'TBA'})
              </div>
              {show.averageRuntime && (
                <div className="flex items-center">
                  <Clock className="w-5 h-5 mr-1.5 text-green-400" />
                  {show.averageRuntime} min
                </div>
              )}
            </div>

            <div 
              className="prose prose-blue prose-lg max-w-none text-slate-600"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(show.summary || "No summary available.") }}
            />
            
            {show.officialSite && (
              <div className="mt-6">
                 <a href={show.officialSite} target="_blank" rel="noreferrer" className="inline-flex items-center bg-blue-600 hover:bg-green-500 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors shadow-md shadow-blue-200">
                    Visit Official Site
                 </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex border-b border-slate-200 mb-8 overflow-x-auto hide-scrollbar">
          <button
            onClick={() => setActiveTab('episodes')}
            className={`flex items-center whitespace-nowrap py-4 px-6 font-semibold border-b-2 transition-colors ${activeTab === 'episodes' ? 'border-green-500 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Clapperboard className="w-5 h-5 mr-2" /> Episodes ({episodes.length})
          </button>
          <button
            onClick={() => setActiveTab('cast')}
            className={`flex items-center whitespace-nowrap py-4 px-6 font-semibold border-b-2 transition-colors ${activeTab === 'cast' ? 'border-green-500 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-800'}`}
          >
            <Users className="w-5 h-5 mr-2" /> Cast ({cast.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8 min-h-[400px]">
          {activeTab === 'episodes' && (
            <div className="space-y-8">
              {Object.keys(seasons).length === 0 ? (
                <p className="text-slate-500">No episode data available.</p>
              ) : (
                Object.keys(seasons).sort((a,b)=>Number(b)-Number(a)).map(season => (
                  <div key={season} className="mb-6">
                    <h3 className="text-2xl font-bold text-slate-800 mb-4 border-b border-green-100 pb-2 flex items-center">
                      <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-md mr-3 text-sm">Season {season}</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {seasons[season].map(ep => (
                        <div key={ep.id} className="flex gap-4 p-3 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors">
                          <img 
                            src={ep.image?.medium || "https://via.placeholder.com/150x84?text=No+Img"} 
                            alt={ep.name}
                            className="w-24 h-16 object-cover rounded-md flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <h4 className="font-semibold text-slate-800 truncate" title={ep.name}>
                              {ep.number}. {ep.name}
                            </h4>
                            <p className="text-sm text-slate-500">{ep.airdate || 'Unknown date'}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'cast' && (
            <div>
              {cast.length === 0 ? (
                <p className="text-slate-500">No cast data available.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {cast.map((item, idx) => (
                    <div key={`${item.person.id}-${idx}`} className="text-center group">
                      <div className="relative mb-3 inline-block overflow-hidden rounded-full border-4 border-slate-50 group-hover:border-green-100 transition-colors">
                        <img 
                          src={item.person.image?.medium || "https://via.placeholder.com/210x295?text=No+Photo"} 
                          alt={item.person.name}
                          className="w-24 h-24 object-cover object-center group-hover:scale-110 transition-transform duration-500"
                        />
                      </div>
                      <h4 className="font-bold text-slate-800 text-sm leading-tight">{item.person.name}</h4>
                      <p className="text-xs text-slate-500 mt-1">{item.character.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Similar Shows Section */}
      {similar.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            <Tv className="w-6 h-6 mr-2 text-green-500" />
            Similar Shows
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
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
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Load initial popular shows
  useEffect(() => {
    const loadInitial = async () => {
      setLoading(true);
      try {
        const popular = await fetchPopularShows();
        setShows(popular);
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
    setSelectedShowId(null); // Reset view if we are on details

    try {
      const results = await fetchSearchResults(query);
      setShows(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = async () => {
    setQuery('');
    setHasSearched(false);
    setSelectedShowId(null);
    setLoading(true);
    try {
      const popular = await fetchPopularShows();
      setShows(popular);
    } catch (err) {
      // Ignore fallback error
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-green-200 selection:text-green-900">
      
      {/* Header / Navbar */}
      <header className="bg-gradient-to-r from-blue-700 to-blue-500 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div 
            className="flex items-center gap-2 text-white cursor-pointer group"
            onClick={() => {
              setSelectedShowId(null);
              if (hasSearched) clearSearch();
            }}
          >
            <div className="bg-white/20 p-2 rounded-lg group-hover:bg-green-400 transition-colors">
              <Tv className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold tracking-tight">ShowTracker</span>
          </div>

          <form onSubmit={handleSearch} className="w-full md:w-auto flex-grow max-w-md relative">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Search for TV shows..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full pl-12 pr-10 py-3 rounded-full bg-white/10 text-white placeholder-blue-100 border border-white/20 focus:outline-none focus:bg-white focus:text-slate-900 focus:placeholder-slate-400 focus:border-green-400 transition-all shadow-inner"
              />
              <Search className={`w-5 h-5 absolute left-4 pointer-events-none transition-colors ${query && query === document.activeElement?.value ? 'text-slate-400' : 'text-blue-100'}`} />
              
              {query && (
                <button 
                  type="button" 
                  onClick={() => setQuery('')}
                  className="absolute right-4 p-1 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>

        </div>
      </header>

      {/* Main Content Area */}
      <main className="min-h-[calc(100vh-80px)]">
        
        {/* Render Show Details if one is selected */}
        {selectedShowId ? (
          <ShowDetails 
            showId={selectedShowId} 
            onBack={() => setSelectedShowId(null)} 
            onShowSelect={setSelectedShowId}
          />
        ) : (
          /* Render Search Results or Popular Shows Grid */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
            
            <div className="flex items-center justify-between mb-8">
              <h1 className="text-2xl font-bold text-slate-800">
                {hasSearched ? `Search Results for "${query}"` : 'Popular Shows'}
              </h1>
              {hasSearched && (
                <button 
                  onClick={clearSearch}
                  className="text-sm font-medium text-blue-600 hover:text-green-600 transition-colors"
                >
                  Clear Results
                </button>
              )}
            </div>

            {loading ? (
              <LoadingSpinner text={hasSearched ? "Searching..." : "Loading shows..."} />
            ) : error ? (
              <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100 text-center">
                {error}
              </div>
            ) : shows.length === 0 ? (
              <div className="text-center py-20 flex flex-col items-center">
                <div className="bg-slate-100 p-6 rounded-full mb-4">
                  <Search className="w-12 h-12 text-slate-400" />
                </div>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">No shows found</h3>
                <p className="text-slate-500">Try adjusting your search terms.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                {shows.map((show) => (
                  <ShowCard key={show.id} show={show} onClick={setSelectedShowId} />
                ))}
              </div>
            )}
          </div>
        )}
      </main>
      
      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 text-center text-sm mt-auto">
        <p>© {new Date().getFullYear()} ShowTracker. Data provided by <a href="https://www.tvmaze.com/" className="text-green-400 hover:text-green-300 transition-colors">TVmaze API</a>.</p>
      </footer>
    </div>
  );
}