'use client'

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import MovieCard from '@/components/cards/MovieCard';
import { useDebounce } from '@/lib/hooks/useDebounce'; // Assuming a debounce hook exists

// Placeholder for Lucide icons
const SearchIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
);
const MicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>
);

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const debouncedQuery = useDebounce(query, 300);

  const handleSearch = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    try {
      // Using the unified metadata endpoint which has fallback logic
      const res = await fetch(`/api/metadata/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    handleSearch(debouncedQuery);
  }, [debouncedQuery, handleSearch]);

  return (
    <main className="min-h-screen container mx-auto px-4 py-8 pt-24">
      <div className="relative max-w-2xl mx-auto mb-12">
        <input
          type="text"
          placeholder="Search for movies and TV shows..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full pl-12 pr-20 py-4 bg-card border border-border rounded-full text-lg placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            <SearchIcon />
        </div>
        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-accent">
            <MicIcon />
        </button>
      </div>

      <div className="flex justify-center gap-4 mb-12">
        <button className="px-4 py-2 bg-card border border-border rounded-full text-sm hover:bg-border">Movies</button>
        <button className="px-4 py-2 bg-card border border-border rounded-full text-sm hover:bg-border">TV Shows</button>
        <button className="px-4 py-2 bg-card border border-border rounded-full text-sm hover:bg-border">Free</button>
        <button className="px-4 py-2 bg-card border border-border rounded-full text-sm hover:bg-border">4K</button>
      </div>

      {loading && <div className="text-center">Loading...</div>}

      <motion.div 
        layout
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
      >
        {results.map((item) => (
          <motion.div key={item.id} layout>
            <MovieCard movie={item} />
          </motion.div>
        ))}
      </motion.div>

      {!loading && debouncedQuery && results.length === 0 && (
        <div className="text-center text-muted-foreground mt-16">
          <h3 className="text-2xl font-bold">No results found</h3>
          <p>Try a different search term.</p>
        </div>
      )}
    </main>
  );
}