import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

// Sesión del administrador: quién entró y si su correo está autorizado.
export function useAdmin() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(!!supabase);

  const checkAdmin = useCallback(async (s: Session | null) => {
    if (!supabase || !s) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }
    const { data } = await supabase.rpc('is_admin');
    setIsAdmin(data === true);
    setChecking(false);
  }, []);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      checkAdmin(data.session);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setChecking(true);
      checkAdmin(s);
    });
    return () => sub.subscription.unsubscribe();
  }, [checkAdmin]);

  const signIn = async (email: string, password: string) => {
    if (!supabase) return 'Supabase no está conectado.';
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (!error) return null;
    if (error.message.toLowerCase().includes('invalid'))
      return 'Correo o contraseña incorrectos.';
    return 'No se pudo entrar. Revisa tu internet e inténtalo de nuevo.';
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
  };

  return { session, isAdmin, checking, signIn, signOut };
}
