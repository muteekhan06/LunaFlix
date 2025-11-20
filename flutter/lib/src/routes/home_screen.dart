import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'package:stream_hub/src/models/movie.dart';
import 'package:stream_hub/src/providers/auth_provider.dart';
import 'package:stream_hub/src/routes/login_screen.dart';
import 'package:stream_hub/src/routes/search_screen.dart';
import 'package:stream_hub/src/services/api_client.dart';
import 'package:stream_hub/src/widgets/shimmer_row.dart'; // Using the MovieRow from this file

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final ApiClient _apiClient = ApiClient();
  Future<Map<String, List<Movie>>>? _movieFutures;

  @override
  void initState() {
    super.initState();
    _loadMovies();
  }

  void _loadMovies() {
    _movieFutures = Future.wait([
      _apiClient.getTrendingMovies(),
      _apiClient.getPopularMovies(),
      _apiClient.getTopRatedMovies(),
      _apiClient.getUpcomingMovies(),
    ]).then((results) => {
      'trending': results[0],
      'popular': results[1],
      'topRated': results[2],
      'upcoming': results[3],
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('StreamHub', style: TextStyle(fontWeight: FontWeight.bold)),
        actions: [
          IconButton(
            icon: const Icon(Icons.search),
            onPressed: () {
              Navigator.push(
                context,
                MaterialPageRoute(builder: (context) => const SearchScreen()),
              );
            },
          ),
          Consumer<AuthProvider>(
            builder: (context, auth, child) {
              if (auth.user != null) {
                return PopupMenuButton(
                  itemBuilder: (context) => [
                    const PopupMenuItem(value: 'logout', child: Text('Logout')),
                  ],
                  onSelected: (value) {
                    if (value == 'logout') {
                      auth.signOut();
                    }
                  },
                  child: const CircleAvatar(
                    child: Icon(Icons.person),
                  ),
                );
              } else {
                return IconButton(
                  icon: const Icon(Icons.login),
                  onPressed: () {
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (context) => const LoginScreen()),
                    );
                  },
                );
              }
            },
          ),
        ],
      ),
      body: FutureBuilder<Map<String, List<Movie>>>(
        future: _movieFutures,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return _buildLoading();
          }
          if (snapshot.hasError) {
            return Center(child: Text('Error: ${snapshot.error}'));
          }
          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No movies found.'));
          }

          final movies = snapshot.data!;
          final trending = movies['trending']!;
          // TODO: Implement Hero Carousel with trending[0]

          return SingleChildScrollView(
            child: Column(
              children: [
                // Placeholder for Hero Carousel
                Container(
                  height: 250,
                  color: Colors.grey[900],
                  child: Center(child: Text(trending.isNotEmpty ? trending[0].title : 'Hero')),
                ),
                const SizedBox(height: 20),
                MovieRow(title: 'Trending Now', movies: trending),
                MovieRow(title: 'Popular', movies: movies['popular']!),
                MovieRow(title: 'Top Rated', movies: movies['topRated']!),
                MovieRow(title: 'Upcoming', movies: movies['upcoming']!),
              ],
            ),
          );
        },
      ),
    );
  }

  Widget _buildLoading() {
    return const SingleChildScrollView(
      child: Column(
        children: [
          // Shimmer for Hero
          SizedBox(height: 250),
          SizedBox(height: 20),
          MovieRow(title: 'Trending Now'),
          MovieRow(title: 'Popular'),
          MovieRow(title: 'Top Rated'),
          MovieRow(title: 'Upcoming'),
        ],
      ),
    );
  }
}
