import {
  getTrendingMovies,
  getPopularMovies,
  getTopRatedMovies,
  getUpcomingMovies,
} from "@/lib/api/tmdb";
import HeroCarousel from "@/components/layout/HeroCarousel";
import MovieRow from "@/components/cards/MovieRow";

export default async function Home() {
  const trendingMoviesData = await getTrendingMovies();
  const popularMoviesData = await getPopularMovies();
  const topRatedMoviesData = await getTopRatedMovies();
  const upcomingMoviesData = await getUpcomingMovies();

  const trendingMovies = trendingMoviesData?.results || [];
  const popularMovies = popularMoviesData?.results || [];
  const topRatedMovies = topRatedMoviesData?.results || [];
  const upcomingMovies = upcomingMoviesData?.results || [];

  return (
    <div className="space-y-8">
      <HeroCarousel movies={trendingMovies} />
      
      <div className="container mx-auto space-y-12">
        <MovieRow title="Trending Now" movies={trendingMovies.slice(1)} />
        <MovieRow title="Popular Movies" movies={popularMovies} />
        <MovieRow title="Top Rated" movies={topRatedMovies} />
        <MovieRow title="Upcoming" movies={upcomingMovies} />
      </div>
    </div>
  );
}