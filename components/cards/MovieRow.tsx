'use client'

import MovieCard, { MovieCardSkeleton } from './MovieCard';
import { motion } from 'framer-motion';

interface MovieRowProps {
  title: string;
  movies: any[]; // Replace with a proper movie type later
}

const MovieRow = ({ title, movies }: MovieRowProps) => {
  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold mb-4 px-4 md:px-8">{title}</h2>
      <div className="relative">
        <div className="flex space-x-4 overflow-x-auto pb-4 px-4 md:px-8 scrollbar-hide">
          {movies && movies.length > 0 
            ? movies.map((movie, index) => (
                <motion.div
                  key={movie.id}
                  initial={{ opacity: 0, x: 50 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1, type: 'spring', stiffness: 120 }}
                  className="min-w-[180px] md:min-w-[220px]"
                >
                  <MovieCard movie={movie} />
                </motion.div>
              ))
            : Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="min-w-[180px] md:min-w-[220px]">
                  <MovieCardSkeleton />
                </div>
              ))
          }
        </div>
      </div>
    </div>
  );
};

export default MovieRow;
