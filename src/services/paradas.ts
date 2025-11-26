import { supabase } from '../config/supabase';

interface Parada {
  id: string | number;
  nombre: string;
  latitud: number | string;
  longitud: number | string;
  descripcion?: string;
  facultad?: string;
  referencia?: string;
  created_at?: string;
}

export const getParadas = async (): Promise<Parada[]> => {
  const { data, error } = await supabase
    .from('paradas')
    .select('*')
    .order('nombre', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const getParadaById = async (id: string | number): Promise<Parada> => {
  const { data, error } = await supabase
    .from('paradas')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const createParada = async (parada: Omit<Parada, 'id' | 'created_at'>): Promise<Parada> => {
  const { data, error } = await supabase
    .from('paradas')
    .insert([parada])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateParada = async (id: string | number, parada: Partial<Parada>): Promise<Parada> => {
  const { data, error } = await supabase
    .from('paradas')
    .update(parada)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteParada = async (id: string | number): Promise<void> => {
  const { error } = await supabase
    .from('paradas')
    .delete()
    .eq('id', id);

  if (error) throw error;
};
