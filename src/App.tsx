/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { 
  Search, 
  Sparkles, 
  Heart, 
  RefreshCw, 
  Info, 
  ChevronRight,
  Baby,
  BookOpen,
  History,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface BabyName {
  name: string;
  meaning: string;
  origin: string;
  pronunciation?: string;
  style: string[];
}

// --- Constants ---

const NAME_STYLES = [
  "Traditional", "Modern", "Nature-inspired", "Unique", "Strong", "Gentle", "Classic", "Trendy"
];

const ORIGINS = [
  "Any", "English", "Latin", "Greek", "Hebrew", "Arabic", "Sanskrit", "Hindi", "Germanic", "Norse", "Celtic"
];

// --- App Component ---

export default function App() {
  const [names, setNames] = useState<BabyName[]>([]);
  const [favorites, setFavorites] = useState<BabyName[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState<string>("Traditional");
  const [selectedOrigin, setSelectedOrigin] = useState<string>("Any");
  const [searchQuery, setSearchQuery] = useState("");

  // Load favorites from local storage
  useEffect(() => {
    const saved = localStorage.getItem('baby_names_favorites');
    if (saved) {
      try {
        setFavorites(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse favorites", e);
      }
    }
  }, []);

  // Save favorites to local storage
  useEffect(() => {
    localStorage.setItem('baby_names_favorites', JSON.stringify(favorites));
  }, [favorites]);

  const generateNames = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const model = "gemini-3-flash-preview";
      
      const prompt = `Generate 50 meaningful and beautiful baby boy names. 
      Style preference: ${selectedStyle}. 
      Origin preference: ${selectedOrigin === "Any" ? "diverse origins" : selectedOrigin}.
      Provide the meaning, origin, pronunciation guide, and a few descriptive tags for each name.`;

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                meaning: { type: Type.STRING },
                origin: { type: Type.STRING },
                pronunciation: { type: Type.STRING },
                style: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                },
              },
              required: ["name", "meaning", "origin", "style"]
            }
          }
        }
      });

      const result = JSON.parse(response.text || "[]");
      setNames(result);
    } catch (err) {
      console.error(err);
      setError("Failed to generate names. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = (nameObj: BabyName) => {
    setFavorites(prev => {
      const isFav = prev.some(f => f.name === nameObj.name);
      if (isFav) {
        return prev.filter(f => f.name !== nameObj.name);
      } else {
        return [...prev, nameObj];
      }
    });
  };

  const clearFavorites = () => {
    if (confirm("Are you sure you want to clear all favorites?")) {
      setFavorites([]);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] selection:bg-blue-100">
      {/* Header */}
      <header className="max-w-5xl mx-auto px-6 pt-12 pb-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center p-3 bg-blue-50 rounded-full mb-6"
        >
          <Baby className="w-6 h-6 text-blue-500" />
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="serif text-5xl md:text-6xl font-medium text-slate-900 mb-4"
        >
          Little Prince Names
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-slate-500 max-w-lg mx-auto text-lg"
        >
          Discover meaningful names for your baby boy, inspired by tradition, nature, and modern elegance.
        </motion.p>
      </header>

      <main className="max-w-5xl mx-auto px-6 pb-24">
        {/* Controls */}
        <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 mb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Style Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Name Style
              </label>
              <div className="flex flex-wrap gap-2">
                {NAME_STYLES.map(style => (
                  <button
                    key={style}
                    onClick={() => setSelectedStyle(style)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${
                      selectedStyle === style 
                        ? "bg-blue-500 text-white shadow-md shadow-blue-200" 
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>

            {/* Origin Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Origin
              </label>
              <select 
                value={selectedOrigin}
                onChange={(e) => setSelectedOrigin(e.target.value)}
                className="w-full bg-slate-50 border-none rounded-2xl px-4 py-3 text-slate-700 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
              >
                {ORIGINS.map(origin => (
                  <option key={origin} value={origin}>{origin}</option>
                ))}
              </select>
            </div>

            {/* Action */}
            <div className="flex items-end">
              <button
                onClick={generateNames}
                disabled={loading}
                className="w-full bg-slate-900 text-white rounded-2xl py-4 px-6 flex items-center justify-center gap-3 hover:bg-slate-800 transition-all disabled:opacity-50 group"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                )}
                <span className="font-medium">Generate Names</span>
              </button>
            </div>
          </div>
        </section>

        {/* Results */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main List */}
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 bg-red-50 text-red-600 rounded-2xl text-center"
                >
                  {error}
                </motion.div>
              )}

              {names.length === 0 && !loading && !error && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-20 border-2 border-dashed border-slate-100 rounded-3xl"
                >
                  <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Search className="w-6 h-6 text-slate-300" />
                  </div>
                  <p className="text-slate-400">Select your preferences and click generate to start.</p>
                </motion.div>
              )}

              {loading ? (
                <div className="space-y-6">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="bg-white p-8 rounded-3xl border border-slate-100 animate-pulse">
                      <div className="h-8 w-32 bg-slate-100 rounded-lg mb-4" />
                      <div className="h-4 w-full bg-slate-50 rounded-lg mb-2" />
                      <div className="h-4 w-2/3 bg-slate-50 rounded-lg" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {names.map((name, idx) => (
                    <NameCard 
                      key={name.name} 
                      name={name} 
                      isFavorite={favorites.some(f => f.name === name.name)}
                      onToggleFavorite={() => toggleFavorite(name)}
                      index={idx}
                    />
                  ))}
                </div>
              )}
            </AnimatePresence>
          </div>

          {/* Favorites Sidebar */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 p-6 sticky top-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                  <h2 className="font-semibold text-slate-800">Favorites</h2>
                </div>
                {favorites.length > 0 && (
                  <button 
                    onClick={clearFavorites}
                    className="text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {favorites.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-sm text-slate-400 italic">No favorites yet. Tap the heart to save names you love.</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                  {favorites.map((fav) => (
                    <motion.div 
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      key={fav.name}
                      className="group flex items-center justify-between p-3 rounded-2xl bg-slate-50 hover:bg-blue-50 transition-colors"
                    >
                      <div>
                        <p className="font-medium text-slate-800">{fav.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider">{fav.origin}</p>
                      </div>
                      <button 
                        onClick={() => toggleFavorite(fav)}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all"
                      >
                        <Heart className="w-4 h-4 fill-current" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Tip Card */}
            <div className="bg-blue-500 rounded-3xl p-6 text-white shadow-lg shadow-blue-200">
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-5 h-5" />
                <h3 className="font-semibold">Naming Tip</h3>
              </div>
              <p className="text-blue-50 text-sm leading-relaxed">
                Consider how the name sounds with your last name. Say it out loud several times to check for flow and rhythm.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-5xl mx-auto px-6 py-12 border-t border-slate-100 text-center">
        <p className="text-slate-400 text-sm">Crafted with care for your little one.</p>
      </footer>
    </div>
  );
}

// --- Sub-components ---

function NameCard({ 
  name, 
  isFavorite, 
  onToggleFavorite,
  index 
}: { 
  name: BabyName; 
  isFavorite: boolean; 
  onToggleFavorite: () => void;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md transition-shadow group relative overflow-hidden"
    >
      {/* Background Accent */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform" />

      <div className="relative">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="serif text-4xl font-semibold text-slate-900 mb-1">{name.name}</h3>
            {name.pronunciation && (
              <p className="text-slate-400 text-sm font-mono tracking-tight italic">
                [{name.pronunciation}]
              </p>
            )}
          </div>
          <button
            onClick={onToggleFavorite}
            className={`p-3 rounded-2xl transition-all ${
              isFavorite 
                ? "bg-rose-50 text-rose-500" 
                : "bg-slate-50 text-slate-300 hover:text-rose-400"
            }`}
          >
            <Heart className={`w-6 h-6 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        </div>

        <div className="space-y-6">
          <div className="flex items-start gap-3">
            <BookOpen className="w-5 h-5 text-blue-400 mt-1 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Meaning</p>
              <p className="text-slate-600 leading-relaxed">{name.meaning}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <History className="w-5 h-5 text-blue-400 mt-1 shrink-0" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">Origin</p>
              <p className="text-slate-600">{name.origin}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-50 flex flex-wrap gap-2">
          {name.style.map(tag => (
            <span 
              key={tag} 
              className="px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-bold uppercase tracking-widest rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
