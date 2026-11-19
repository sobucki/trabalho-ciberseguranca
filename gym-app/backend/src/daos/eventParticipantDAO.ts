
import { supabase } from '../services/supabase';
import { EventParticipant } from '../models/EventParticipant';

export const createEventParticipant = async (eventParticipant: Omit<EventParticipant, 'id'>): Promise<EventParticipant> => {
  const { data, error } = await supabase.from('event_participants').insert(eventParticipant).select().single();
  if (error) throw error;
  return data;
};

export const getAllEventParticipants = async (): Promise<EventParticipant[]> => {
  const { data, error } = await supabase.from('event_participants').select('*');
  if (error) throw error;
  return data;
};

export const getEventParticipantById = async (id: string): Promise<EventParticipant | null> => {
  const { data, error } = await supabase.from('event_participants').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateEventParticipant = async (id: string, eventParticipant: Partial<EventParticipant>): Promise<EventParticipant> => {
  const { data, error } = await supabase.from('event_participants').update(eventParticipant).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteEventParticipant = async (id: string): Promise<void> => {
  const { error } = await supabase.from('event_participants').delete().eq('id', id);
  if (error) throw error;
};
