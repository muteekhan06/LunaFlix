'use client'

import { motion } from 'framer-motion';
import Link from 'next/link';

const HeroCarousel = ({ movies }: { movies: any[] }) => {
  if (!movies || movies.length === 0) {
    return (
      <div className="relative h-[70vh] w-full flex items-center justify-center">
        <div className="absolute inset-0 bg-black/50 shimmer" />
        <div className="relative z-10 text-center">
            <h1 className="text-5xl font-bold">Loading...</h1>
        </div>
      </div>
    );
  }

  const heroMovie = movies[0]; // For now, just show the first movie
  const backdropUrl = `https://image.tmdb.org/t/p/original${heroMovie.backdrop_path}`;

  return (
    <div className="relative h-[70vh] w-full overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center transition-all duration-500"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-transparent" />
      
      <motion.div 
        className="relative z-10 flex flex-col justify-end h-full container mx-auto p-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 max-w-2xl">{heroMovie.title}</h1>
        <p className="text-md md:text-lg mb-6 max-w-2xl text-muted-foreground line-clamp-3">{heroMovie.overview}</p>
        <div className="flex gap-4">
          <Link href={`/movie/${heroMovie.id}`}>
            <button className="px-8 py-3 bg-accent text-black font-bold rounded-lg hover:bg-accent/80 transition-colors">
              Play Now
            </button>
          </Link>
          <Link href={`/movie/${heroMovie.id}`}>
            <button className="px-8 py-3 bg-card text-text rounded-lg hover:bg-border transition-colors">
              More Info
            </button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default HeroCarousel;
