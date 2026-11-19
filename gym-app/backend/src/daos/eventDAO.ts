
import { supabase } from '../services/supabase';
import { Event } from '../models/Event';

export const createEvent = async (event: Omit<Event, 'id'>): Promise<Event> => {
  const { data, error } = await supabase.from('events').insert(event).select().single();
  if (error) throw error;
  return data;
};

export const getAllEvents = async (): Promise<Event[]> => {
  const { data, error } = await supabase.from('events').select('*');
  if (error) throw error;
  return data;
};

export const getEventById = async (id: string): Promise<Event | null> => {
  const { data, error } = await supabase.from('events').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateEvent = async (id: string, event: Partial<Event>): Promise<Event> => {
  const { data, error } = await supabase.from('events').update(event).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteEvent = async (id: string): Promise<void> => {
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) throw error;
};
