import 'package:flutter/material.dart';
import 'package:stream_hub/src/models/movie.dart';
import 'package:stream_hub/src/services/api_client.dart';
import 'package:video_player/video_player.dart';

class PlayerScreen extends StatefulWidget {
  final Movie movie;

  const PlayerScreen({super.key, required this.movie});

  @override
  State<PlayerScreen> createState() => _PlayerScreenState();
}

class _PlayerScreenState extends State<PlayerScreen> {
  final ApiClient _apiClient = ApiClient();
  VideoPlayerController? _controller;
  Future<void>? _initializeVideoPlayerFuture;
  List<Map<String, dynamic>> _streams = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _fetchStreams();
  }

  void _fetchStreams() {
    _apiClient.getStreamUrls(widget.movie.title).then((streams) {
      setState(() {
        _streams = streams;
        if (_streams.isNotEmpty) {
          _initializePlayer(_streams.first['url']);
        }
        _isLoading = false;
      });
    }).catchError((error) {
      setState(() {
        _isLoading = false;
      });
      // Handle error
    });
  }

  void _initializePlayer(String url) {
    _controller?.dispose();
    _controller = VideoPlayerController.networkUrl(Uri.parse(url));
    _initializeVideoPlayerFuture = _controller!.initialize().then((_) {
      _controller!.play();
    });
    setState(() {});
  }

  @override
  void dispose() {
    _controller?.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      appBar: AppBar(
        title: Text(widget.movie.title),
      ),
      body: Center(
        child: _isLoading
            ? const CircularProgressIndicator()
            : _controller == null
                ? const Text('No streams available.')
                : FutureBuilder(
                    future: _initializeVideoPlayerFuture,
                    builder: (context, snapshot) {
                      if (snapshot.connectionState == ConnectionState.done) {
                        return AspectRatio(
                          aspectRatio: _controller!.value.aspectRatio,
                          child: VideoPlayer(_controller!),
                        );
                      } else {
                        return const Center(child: CircularProgressIndicator());
                      }
                    },
                  ),
      ),
      // TODO: Add stream selector UI
    );
  }
}
