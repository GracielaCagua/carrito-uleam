import { supabase } from '../config/supabase';

interface User {
  id: string | number;
  email: string;
  nombre: string;
  rol: 'admin' | 'estudiante';
  created_at?: string;
}

export const getCurrentUser = (): User | null => {
  const userStr = localStorage.getItem('currentUser');
  return userStr ? JSON.parse(userStr) : null;
};

export const setCurrentUser = (user: User): void => {
  localStorage.setItem('currentUser', JSON.stringify(user));
};

export const logout = (): void => {
  localStorage.removeItem('currentUser');
  window.location.href = '/';
};

export const login = async (email: string): Promise<User> => {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('email', email)
    .single();

  if (error) {
    const { data: newUser, error: createError } = await supabase
      .from('usuarios')
      .insert([{ email, nombre: email.split('@')[0], rol: 'estudiante' }])
      .select()
      .single();

    if (createError) throw createError;
    setCurrentUser(newUser);
    return newUser;
  }

  setCurrentUser(data);
  return data;
};

export const isAdmin = (): boolean => {
  const user = getCurrentUser();
  return user !== null && user.rol === 'admin';
};
