import supabase from './supabase';

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

export const signUp = async (email: string, password: string, name: string): Promise<AppUser> => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name, display_name: name } },
  });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Sign up failed');
  return {
    uid: data.user.id,
    email: data.user.email || null,
    displayName: name,
    photoURL: null,
  };
};

export const signIn = async (email: string, password: string): Promise<AppUser> => {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  if (!data.user) throw new Error('Sign in failed');
  return {
    uid: data.user.id,
    email: data.user.email || null,
    displayName: data.user.user_metadata?.display_name || data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
    photoURL: data.user.user_metadata?.avatar_url || null,
  };
};

export const signInWithGoogle = async (): Promise<void> => {
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo: window.location.origin },
  });
  if (error) throw new Error(error.message);
};

export const logOut = async () => {
  await supabase.auth.signOut();
};

export const onAuthChange = (callback: (user: AppUser | null) => void) => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      callback({
        uid: session.user.id,
        email: session.user.email || null,
        displayName: session.user.user_metadata?.display_name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
        photoURL: session.user.user_metadata?.avatar_url || null,
      });
    } else {
      callback(null);
    }
  });

  const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
    if (session?.user) {
      callback({
        uid: session.user.id,
        email: session.user.email || null,
        displayName: session.user.user_metadata?.display_name || session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'User',
        photoURL: session.user.user_metadata?.avatar_url || null,
      });
    } else {
      callback(null);
    }
  });

  return () => subscription.unsubscribe();
};
