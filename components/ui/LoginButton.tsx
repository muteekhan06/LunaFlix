'use client'

import { useState, useEffect } from 'react';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import Image from 'next/image';

const UserIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);

export default function LoginButton() {
  const [user, setUser] = useState<any>(null);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const supabase = createClientComponentClient();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
    });

    // Initial check
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${location.origin}/api/auth/callback`,
      },
    });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setDropdownOpen(false);
  };

  if (user) {
    return (
      <div className="relative">
        <button onClick={() => setDropdownOpen(!isDropdownOpen)} className="transition-transform hover:scale-110">
          <Image 
            src={user.user_metadata.avatar_url || ''}
            alt={user.user_metadata.name || 'User Avatar'}
            width={32}
            height={32}
            className="rounded-full"
          />
        </button>
        {isDropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg py-1">
            <a href="/watchlist" className="block px-4 py-2 text-sm text-text hover:bg-border">Watchlist</a>
            <button onClick={handleLogout} className="w-full text-left block px-4 py-2 text-sm text-text hover:bg-border">
              Logout
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <button onClick={handleGoogleLogin} className="hover:text-accent transition-colors">
      <UserIcon />
    </button>
  );
}