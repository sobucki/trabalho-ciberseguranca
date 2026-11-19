
import { supabase } from '../services/supabase';
import { Training } from '../models/Training';

export const createTraining = async (training: Omit<Training, 'id'>): Promise<Training> => {
  const { data, error } = await supabase.from('trainings').insert(training).select().single();
  if (error) throw error;
  return data;
};

export const getAllTrainings = async (): Promise<Training[]> => {
  const { data, error } = await supabase.from('trainings').select('*');
  if (error) throw error;
  return data;
};

export const getTrainingById = async (id: string): Promise<Training | null> => {
  const { data, error } = await supabase.from('trainings').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateTraining = async (id: string, training: Partial<Training>): Promise<Training> => {
  const { data, error } = await supabase.from('trainings').update(training).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteTraining = async (id: string): Promise<void> => {
  const { error } = await supabase.from('trainings').delete().eq('id', id);
  if (error) throw error;
};
