import { getMovieDetails, getMovieVideos, getMovieCredits } from "@/lib/api/tmdb";
import Image from "next/image";
import Link from "next/link";
import CastMemberCard from "@/components/cards/CastMemberCard";

type Props = { params: { id: string } };

export default async function MoviePage({ params }: Props) {
  const id = params.id;
  const movieDetailsData = await getMovieDetails(id);
  const movieVideosData = await getMovieVideos(id);
  const movieCreditsData = await getMovieCredits(id);

  if (!movieDetailsData) {
    return <div className="min-h-screen flex items-center justify-center">Movie not found.</div>;
  }

  const movie = movieDetailsData;
  const trailer = movieVideosData?.results?.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = movieCreditsData?.cast || [];

  return (
    <main>
      {/* Backdrop */}
      <div className="relative h-[50vh] md:h-[60vh] w-full overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={`https://image.tmdb.org/t/p/original${movie.backdrop_path}`}
            alt={movie.title}
            layout="fill"
            objectFit="cover"
            className="blur-sm scale-110"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/70 to-transparent" />
      </div>

      {/* Content */}
      <div className="relative container mx-auto -mt-32 md:-mt-48 z-10 p-4 md:p-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0 w-48 md:w-64 mx-auto md:mx-0">
            <Image
              src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
              alt={movie.title}
              width={500}
              height={750}
              className="rounded-lg shadow-2xl"
            />
          </div>

          {/* Info */}
          <div className="flex-1 pt-8 md:pt-16">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter mb-2">{movie.title}</h1>
            <div className="flex items-center gap-4 text-muted-foreground mb-6">
              <span>★ {movie.vote_average?.toFixed(1)}</span>
              <span>•</span>
              <span>{movie.release_date?.split('-')[0]}</span>
              <span>•</span>
              <span>{Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
            </div>

            <p className="text-lg mb-6 max-w-3xl">{movie.overview}</p>

            <div className="flex flex-wrap gap-4 mb-8">
              <Link href={`/watch/movie/${id}`}>
                <button className="px-8 py-3 bg-accent text-black font-bold rounded-lg hover:bg-accent/80 transition-colors">
                  ▶ Watch Now
                </button>
              </Link>
              <button className="px-8 py-3 bg-card text-text rounded-lg hover:bg-border transition-colors">
                + Add to Watchlist
              </button>
            </div>
          </div>
        </div>

        {/* Cast */}
        {cast.length > 0 && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold mb-6">Cast</h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {cast.slice(0, 12).map((person: any) => (
                <CastMemberCard key={person.id} person={person} />
              ))}
            </div>
          </div>
        )}

        {/* Trailer */}
        {trailer && (
          <div className="mt-12">
            <h2 className="text-3xl font-bold mb-6">Trailer</h2>
            <div className="aspect-video">
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title="Trailer"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full rounded-lg"
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}