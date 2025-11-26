import { supabase } from '../config/supabase';

interface Carrito {
  id: string | number;
  numero: number;
  capacidad: number;
  estado: string;
  descripcion?: string;
  created_at?: string;
}

export const getCarritos = async (): Promise<Carrito[]> => {
  const { data, error } = await supabase
    .from('carritos')
    .select('*')
    .order('numero', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const getCarritoById = async (id: string | number): Promise<Carrito> => {
  const { data, error } = await supabase
    .from('carritos')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
};

export const createCarrito = async (carrito: Omit<Carrito, 'id' | 'created_at'>): Promise<Carrito> => {
  const { data, error } = await supabase
    .from('carritos')
    .insert([carrito])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateCarrito = async (id: string | number, carrito: Partial<Carrito>): Promise<Carrito> => {
  const { data, error } = await supabase
    .from('carritos')
    .update(carrito)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteCarrito = async (id: string | number): Promise<void> => {
  const { error } = await supabase
    .from('carritos')
    .delete()
    .eq('id', id);

  if (error) throw error;
};
