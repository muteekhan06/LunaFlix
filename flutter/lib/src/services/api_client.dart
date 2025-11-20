import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:stream_hub/src/models/movie.dart';
import 'package:stream_hub/src/utils/constants.dart';

class ApiClient {
  final http.Client _client;

  ApiClient({http.Client? client}) : _client = client ?? http.Client();

  Future<List<Movie>> _fetchMovies(String endpoint) async {
    final response = await _client.get(Uri.parse('$TMDB_BASE_URL/$endpoint?api_key=$TMDB_API_KEY'));

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> results = data['results'];
      return results.map((json) => Movie.fromJson(json)).toList();
    } else {
      throw Exception('Failed to load movies from endpoint: $endpoint');
    }
  }

  Future<List<Movie>> getTrendingMovies() => _fetchMovies('trending/movie/day');
  Future<List<Movie>> getPopularMovies() => _fetchMovies('movie/popular');
  Future<List<Movie>> getTopRatedMovies() => _fetchMovies('movie/top_rated');
  Future<List<Movie>> getUpcomingMovies() => _fetchMovies('movie/upcoming');

  Future<List<Map<String, dynamic>>> getStreamUrls(String title) async {
    // Assuming the web app is running on localhost:3000 for development
    final response = await _client.get(Uri.parse('http://localhost:3000/api/stream?title=${Uri.encodeComponent(title)}'));

    if (response.statusCode == 200) {
      final data = json.decode(response.body);
      final List<dynamic> results = data['streams'];
      return results.cast<Map<String, dynamic>>();
    } else {
      throw Exception('Failed to get stream URLs');
    }
  }
}
}
