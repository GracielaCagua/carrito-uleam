import { supabase } from '../config/supabase';

interface Carrito {
  id: string | number;
  numero: number;
}

interface Ruta {
  id: string | number;
  nombre: string;
}

interface Horario {
  id: string | number;
  carrito_id: string | number;
  ruta_id: string | number;
  dias_semana: string[];
  hora_inicio: string;
  hora_fin: string;
  carritos: Carrito;
  rutas?: Ruta;
  created_at?: string;
}

interface Posicion {
  id: string | number;
  carrito_id: string | number;
  latitud: number | string;
  longitud: number | string;
  timestamp?: string;
}

export const getHorarios = async (): Promise<Horario[]> => {
  const { data, error } = await supabase
    .from('horarios')
    .select(`
      *,
      carritos (*),
      rutas (*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
};

export const getHorariosByCarrito = async (carritoId: string | number): Promise<Horario[]> => {
  const { data, error } = await supabase
    .from('horarios')
    .select(`
      *,
      rutas (*)
    `)
    .eq('carrito_id', carritoId);

  if (error) throw error;
  return data || [];
};

export const createHorario = async (horario: Omit<Horario, 'id' | 'created_at' | 'carritos' | 'rutas'>): Promise<Horario> => {
  const { data, error } = await supabase
    .from('horarios')
    .insert([horario])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateHorario = async (id: string | number, horario: Partial<Horario>): Promise<Horario> => {
  const { data, error } = await supabase
    .from('horarios')
    .update(horario)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteHorario = async (id: string | number): Promise<void> => {
  const { error } = await supabase
    .from('horarios')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const getPosicionCarrito = async (carritoId: string | number): Promise<Posicion | null> => {
  const { data, error } = await supabase
    .from('posiciones')
    .select('*')
    .eq('carrito_id', carritoId)
    .order('timestamp', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data || null;
};

export const updatePosicionCarrito = async (carritoId: string | number, latitud: number, longitud: number): Promise<Posicion> => {
  const { data, error } = await supabase
    .from('posiciones')
    .insert([{
      carrito_id: carritoId,
      latitud,
      longitud
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};
