const API_KEY = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_KEY;
const BASE_URL = 'https://api.themoviedb.org/3';

const fetchFromTMDB = async (endpoint: string) => {
  if (!API_KEY) {
    console.error("TMDB_API_KEY is not set.");
    return null;
  }

  try {
    const res = await fetch(`${BASE_URL}/${endpoint}?api_key=${API_KEY}`,
      {
        next: { revalidate: 3600 } // Revalidate every hour
      });
    if (!res.ok) {
      console.error(`TMDB API error: ${res.status} ${res.statusText}`);
      return null;
    }
    return res.json();
  } catch (error) {
    console.error("Failed to fetch from TMDB", error);
    return null;
  }
};

export const getTrendingMovies = () => fetchFromTMDB('trending/movie/day');
export const getPopularMovies = () => fetchFromTMDB('movie/popular');
export const getTopRatedMovies = () => fetchFromTMDB('movie/top_rated');
export const getUpcomingMovies = () => fetchFromTMDB('movie/upcoming');

export const getMovieDetails = (id: string) => fetchFromTMDB(`movie/${id}`);
export const getMovieVideos = (id: string) => fetchFromTMDB(`movie/${id}/videos`);
export const getMovieCredits = (id: string) => fetchFromTMDB(`movie/${id}/credits`);
export const searchMovies = (query: string) => fetchFromTMDB(`search/multi&query=${query}`);