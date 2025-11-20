import 'package:supabase_flutter/supabase_flutter.dart';

class SupabaseService {
  final SupabaseClient _client = Supabase.instance.client;

  Stream<AuthState> get authStateChanges => _client.auth.onAuthStateChange;

  User? get currentUser => _client.auth.currentUser;

  Future<AuthResponse> signUp(String email, String password) async {
    return await _client.auth.signUp(email: email, password: password);
  }

  Future<AuthResponse> signIn(String email, String password) async {
    return await _client.auth.signInWithPassword(email: email, password: password);
  }

  Future<void> signInWithGoogle() async {
    // TODO: Implement Google Sign-In for Flutter
    // This requires platform-specific setup (Android/iOS)
    // For now, this is a placeholder.
    throw UnimplementedError('Google Sign-In is not implemented yet.');
  }

  Future<void> signOut() async {
    await _client.auth.signOut();
  }
}
