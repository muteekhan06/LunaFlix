import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const supabase = createRouteHandlerClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabase
    .from('watchlist')
    .select('movie_id')
    .eq('user_id', session.user.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data.map(item => item.movie_id));
}

export async function POST(request: Request) {
  const { movieId } = await request.json();
  if (!movieId) {
    return NextResponse.json({ error: 'movieId is required' }, { status: 400 });
  }

  const supabase = createRouteHandlerClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Check if already in watchlist
  const { data: existing, error: selectError } = await supabase
    .from('watchlist')
    .select('id')
    .eq('user_id', session.user.id)
    .eq('movie_id', movieId)
    .single();

  if (existing) {
    return NextResponse.json({ message: 'Already in watchlist' });
  }

  const { error } = await supabase
    .from('watchlist')
    .insert({ user_id: session.user.id, movie_id: movieId });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Added to watchlist' }, { status: 201 });
}

export async function DELETE(request: Request) {
  const { movieId } = await request.json();
  if (!movieId) {
    return NextResponse.json({ error: 'movieId is required' }, { status: 400 });
  }

  const supabase = createRouteHandlerClient({ cookies });
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { error } = await supabase
    .from('watchlist')
    .delete()
    .eq('user_id', session.user.id)
    .eq('movie_id', movieId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: 'Removed from watchlist' });
}