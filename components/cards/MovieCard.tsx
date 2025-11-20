'use client'

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';

interface MovieCardProps {
  movie: {
    id: number;
    title: string;
    poster_path: string;
    vote_average: number;
  };
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const posterUrl = `https://image.tmdb.org/t/p/w500${movie.poster_path}`;

  return (
    <Link href={`/movie/${movie.id}`}>
      <motion.div
        className="relative rounded-lg overflow-hidden bg-card border border-border cursor-pointer"
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 300 }}
      >
        <Image
          src={posterUrl}
          alt={movie.title}
          width={500}
          height={750}
          className="w-full h-auto"
        />
        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
          <h3 className="text-lg font-bold truncate">{movie.title}</h3>
          <p className="text-sm text-muted-foreground">Rating: {movie.vote_average.toFixed(1)}</p>
        </div>
      </motion.div>
    </Link>
  );
};

export const MovieCardSkeleton = () => (
  <div className="relative rounded-lg overflow-hidden bg-card border border-border">
    <div className="w-full aspect-[2/3] shimmer" />
  </div>
);

export default MovieCard;