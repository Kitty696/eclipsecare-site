import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { AuthError, User } from '@supabase/supabase-js';
import { supabase, type Profile } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  /** True until we know whether someone is signed in and have their details. */
  loading: boolean;
  /** True once the person has chosen to sign out, so pages can say so instead of "please sign in". */
  leaving: boolean;
  /** `needsConfirmation` means an email with a confirmation link was sent and the person is not signed in yet. */
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: AuthError | null; needsConfirmation: boolean }>;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<{ error: Error | null }>;
  sendPasswordReset: (email: string) => Promise<{ error: AuthError | null }>;
  updatePassword: (password: string) => Promise<{ error: AuthError | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const nameFrom = (user: User) => {
  const fromSignUp = (user.user_metadata?.full_name as string | undefined)?.trim();
  return fromSignUp || user.email?.split('@')[0] || 'Participant';
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [leaving, setLeaving] = useState(false);
  // Whose details are loaded (or loading), so a routine session refresh does not reload them.
  const loadedFor = useRef<string | null>(null);

  const loadProfile = useCallback(async (current: User) => {
    loadedFor.current = current.id;
    try {
      const { data, error } = await supabase.from('profiles').select('*').eq('id', current.id).maybeSingle();
      if (error) throw error;

      if (data) {
        setProfile(data);
        return;
      }

      // No details saved yet (for example the account was confirmed by email
      // after signing up). Create them now so the portal can open.
      const { data: created, error: createError } = await supabase
        .from('profiles')
        .insert({ id: current.id, full_name: nameFrom(current) })
        .select('*')
        .maybeSingle();
      if (createError) throw createError;
      setProfile(created);
    } catch (error) {
      console.error('Error loading profile:', error);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session?.user) setLoading(false);
      else if (loadedFor.current !== session.user.id) loadProfile(session.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Run after this callback returns: the sign-in library must not be called from inside it.
      setTimeout(() => {
        setUser(session?.user ?? null);
        if (!session?.user) {
          loadedFor.current = null;
          setProfile(null);
          setLoading(false);
        } else if (loadedFor.current !== session.user.id) {
          // Someone has just signed in: show "loading" until their details arrive.
          setLeaving(false);
          setLoading(true);
          loadProfile(session.user);
        }
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/portal`,
        },
      });
      if (error) return { error, needsConfirmation: false };
      // With email confirmation switched on there is no session until the link is followed.
      return { error: null, needsConfirmation: !data.session };
    } catch (error) {
      return { error: error as AuthError, needsConfirmation: false };
    }
  };

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signOut = async () => {
    setLeaving(true);
    await supabase.auth.signOut();
    loadedFor.current = null;
    setProfile(null);
    setUser(null);
  };

  const updateProfile = async (data: Partial<Profile>) => {
    if (!user) return { error: new Error('Not signed in') };
    try {
      const { error } = await supabase.from('profiles').update(data).eq('id', user.id);
      if (error) throw error;
      await loadProfile(user);
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    return { error };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error };
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, leaving, signUp, signIn, signOut, updateProfile, sendPasswordReset, updatePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
