import { NextResponse } from 'next/server';
import FallbackEngine from '@/lib/fallback/FallbackEngine';
import * as TMDB from '@/lib/api/tmdb';
import * as OMDB from '@/lib/api/omdb';
import * as TVMaze from '@/lib/api/tvmaze';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  const query = url.searchParams.get('q');

  if (id) {
    return handleIdLookup(id);
  } else if (query) {
    return handleSearch(query);
  } else {
    return NextResponse.json({ error: 'Missing id or q parameter' }, { status: 400 });
  }
}

async function handleIdLookup(id: string) {
  const sources = [
    { name: 'tmdb', fetch: () => TMDB.getMovieDetails(id) },
    // Add other detail sources if needed
  ];

  try {
    const data = await FallbackEngine.get(sources);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: String(err) }, { status: 502 });
  }
}

async function handleSearch(query: string) {
    const sources = [
        { name: 'tmdb', fetch: () => TMDB.searchMovies(query) },
        // { name: 'omdb', fetch: () => OMDB.search(query) }, // OMDb search is less reliable for general queries
    ];

    try {
        const data = await FallbackEngine.get(sources);
        // The search page component expects results under a `results` key
        return NextResponse.json({ results: data.results });
    } catch (err: any) {
        return NextResponse.json({ error: String(err) }, { status: 502 });
    }
}