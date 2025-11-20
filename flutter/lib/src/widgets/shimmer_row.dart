import 'package:flutter/material.dart';
import 'package:shimmer/shimmer.dart';
import 'package:stream_hub/src/models/movie.dart';
import 'package:stream_hub/src/widgets/movie_card.dart';

class MovieRow extends StatelessWidget {
  final String title;
  final List<Movie>? movies;

  const MovieRow({super.key, required this.title, this.movies});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
          child: Text(
            title,
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.bold),
          ),
        ),
        SizedBox(
          height: 200,
          child: movies == null
              ? _buildShimmer(context)
              : ListView.builder(
                  scrollDirection: Axis.horizontal,
                  itemCount: movies!.length,
                  itemBuilder: (context, index) {
                    return Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 8.0),
                      child: SizedBox(
                        width: 130,
                        child: MovieCard(movie: movies![index]),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _buildShimmer(BuildContext context) {
    return Shimmer.fromColors(
      baseColor: Colors.grey[900]!,
      highlightColor: Colors.grey[850]!,
      child: ListView.builder(
        scrollDirection: Axis.horizontal,
        itemCount: 5,
        itemBuilder: (context, index) {
          return Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8.0),
            child: SizedBox(
              width: 130,
              child: Container(
                decoration: BoxDecoration(
                  color: Colors.black,
                  borderRadius: BorderRadius.circular(8.0),
                ),
              ),
            ),
          );
        },
      ),
    );
  }
}
