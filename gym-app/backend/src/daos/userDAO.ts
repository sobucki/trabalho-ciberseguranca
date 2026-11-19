
import { supabase } from '../services/supabase';
import { User } from '../models/User';

export const createUser = async (user: Omit<User, 'id' | 'created_at'>): Promise<User> => {
  const { data, error } = await supabase.from('users').insert(user).select().single();
  if (error) throw error;
  return data;
};

export const getAllUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase.from('users').select('*');
  if (error) throw error;
  return data;
};

export const getUserById = async (id: string): Promise<User | null> => {
  const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateUser = async (id: string, user: Partial<User>): Promise<User> => {
  const { data, error } = await supabase.from('users').update(user).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteUser = async (id: string): Promise<void> => {
  const { error } = await supabase.from('users').delete().eq('id', id);
  if (error) throw error;
};
