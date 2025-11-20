import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { getMovieDetails } from '@/lib/api/tmdb';
import MovieCard from '@/components/cards/MovieCard';
import Link from 'next/link';

export default async function WatchlistPage() {
  const supabase = createServerComponentClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center">
        <h1 className="text-4xl font-bold mb-4">Access Denied</h1>
        <p className="text-lg text-muted-foreground mb-8">Please log in to view your watchlist.</p>
        <Link href="/">
            <button className="px-8 py-3 bg-accent text-black font-bold rounded-lg hover:bg-accent/80 transition-colors">
              Go to Homepage
            </button>
        </Link>
      </div>
    );
  }

  const { data: watchlist, error } = await supabase
    .from('watchlist')
    .select('movie_id')
    .eq('user_id', session.user.id);

  if (error || !watchlist) {
    return <div className="min-h-screen flex items-center justify-center">Error fetching watchlist.</div>;
  }

  const moviePromises = watchlist.map(item => getMovieDetails(item.movie_id));
  const movies = (await Promise.all(moviePromises)).filter(Boolean);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 pt-24">My Watchlist</h1>
      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {movies.map(movie => (
            movie && <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground">Your watchlist is empty.</p>
          <p className="text-sm mt-2 text-muted-foreground">Browse movies and add them to your list!</p>
        </div>
      )}
    </div>
  );
}