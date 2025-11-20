import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';

class WatchlistProvider extends ChangeNotifier {
  final SupabaseClient _client = Supabase.instance.client;
  List<int> _movieIds = [];

  List<int> get movieIds => _movieIds;

  WatchlistProvider() {
    _client.auth.onAuthStateChange.listen((data) {
      if (data.session != null) {
        fetchWatchlist();
      } else {
        _movieIds = [];
        notifyListeners();
      }
    });
  }

  Future<void> fetchWatchlist() async {
    if (_client.auth.currentUser == null) return;

    final response = await _client
        .from('watchlist')
        .select('movie_id')
        .eq('user_id', _client.auth.currentUser!.id);

    _movieIds = (response as List).map((item) => int.parse(item['movie_id'].toString())).toList();
    notifyListeners();
  }

  Future<void> addToWatchlist(int movieId) async {
    if (_client.auth.currentUser == null) return;

    if (!_movieIds.contains(movieId)) {
      await _client.from('watchlist').insert({
        'user_id': _client.auth.currentUser!.id,
        'movie_id': movieId.toString(),
      });
      _movieIds.add(movieId);
      notifyListeners();
    }
  }

  Future<void> removeFromWatchlist(int movieId) async {
    if (_client.auth.currentUser == null) return;

    await _client
        .from('watchlist')
        .delete()
        .eq('user_id', _client.auth.currentUser!.id)
        .eq('movie_id', movieId.toString());

    _movieIds.remove(movieId);
    notifyListeners();
  }

  bool isInWatchlist(int movieId) {
    return _movieIds.contains(movieId);
  }
}
