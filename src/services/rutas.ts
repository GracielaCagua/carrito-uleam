import { supabase } from '../config/supabase';

interface Parada {
  id: string | number;
  nombre: string;
  latitud: number;
  longitud: number;
  descripcion?: string;
}

interface RutaParada {
  id: string | number;
  orden: number;
  tiempo_estimado_minutos: number;
  paradas: Parada;
}

interface Ruta {
  id: string | number;
  nombre: string;
  descripcion?: string;
  color?: string;
  ruta_paradas?: RutaParada[];
  created_at?: string;
}

export const getRutas = async (): Promise<Ruta[]> => {
  const { data, error } = await supabase
    .from('rutas')
    .select(`
      *,
      ruta_paradas (
        id,
        orden,
        tiempo_estimado_minutos,
        paradas (*)
      )
    `)
    .order('nombre', { ascending: true });

  if (error) throw error;
  return data || [];
};

export const getRutaById = async (id: string | number): Promise<Ruta> => {
  const { data, error } = await supabase
    .from('rutas')
    .select(`
      *,
      ruta_paradas (
        id,
        orden,
        tiempo_estimado_minutos,
        paradas (*)
      )
    `)
    .eq('id', id)
    .single();

  if (error) throw error;
  
  if (data.ruta_paradas) {
    data.ruta_paradas.sort((a, b) => a.orden - b.orden);
  }
  
  return data;
};

export const createRuta = async (ruta: Omit<Ruta, 'id' | 'created_at' | 'ruta_paradas'>): Promise<Ruta> => {
  const { data, error } = await supabase
    .from('rutas')
    .insert([ruta])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateRuta = async (id: string | number, ruta: Partial<Ruta>): Promise<Ruta> => {
  const { data, error } = await supabase
    .from('rutas')
    .update(ruta)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteRuta = async (id: string | number): Promise<void> => {
  const { error } = await supabase
    .from('rutas')
    .delete()
    .eq('id', id);

  if (error) throw error;
};

export const addParadaToRuta = async (rutaId: string | number, paradaId: string | number, orden: number, tiempoEstimado = 5): Promise<RutaParada> => {
  const { data, error } = await supabase
    .from('ruta_paradas')
    .insert([{
      ruta_id: rutaId,
      parada_id: paradaId,
      orden,
      tiempo_estimado_minutos: tiempoEstimado
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const removeParadaFromRuta = async (rutaParadaId: string | number): Promise<void> => {
  const { error } = await supabase
    .from('ruta_paradas')
    .delete()
    .eq('id', rutaParadaId);

  if (error) throw error;
};
