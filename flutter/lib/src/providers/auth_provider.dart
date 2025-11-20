import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:stream_hub/src/services/supabase_service.dart';

class AuthProvider extends ChangeNotifier {
  final SupabaseService _supabaseService = SupabaseService();
  User? _user;

  User? get user => _user;

  AuthProvider() {
    _user = _supabaseService.currentUser;
    _supabaseService.authStateChanges.listen((data) {
      _user = data.session?.user;
      notifyListeners();
    });
  }

  Future<void> signUp(String email, String password) async {
    await _supabaseService.signUp(email, password);
    notifyListeners();
  }

  Future<void> signIn(String email, String password) async {
    await _supabaseService.signIn(email, password);
    notifyListeners();
  }

  Future<void> signOut() async {
    await _supabaseService.signOut();
    _user = null;
    notifyListeners();
  }
}
