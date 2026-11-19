
import { supabase } from '../services/supabase';
import { Professor } from '../models/Professor';

export const createProfessor = async (professor: Omit<Professor, 'id'>): Promise<Professor> => {
  const { data, error } = await supabase.from('professors').insert(professor).select().single();
  if (error) throw error;
  return data;
};

export const getAllProfessors = async (): Promise<Professor[]> => {
  const { data, error } = await supabase.from('professors').select('*');
  if (error) throw error;
  return data;
};

export const getProfessorById = async (id: string): Promise<Professor | null> => {
  const { data, error } = await supabase.from('professors').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateProfessor = async (id: string, professor: Partial<Professor>): Promise<Professor> => {
  const { data, error } = await supabase.from('professors').update(professor).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteProfessor = async (id: string): Promise<void> => {
  const { error } = await supabase.from('professors').delete().eq('id', id);
  if (error) throw error;
};
