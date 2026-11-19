
import { supabase } from '../services/supabase';
import { PhysicalAssessment } from '../models/PhysicalAssessment';

export const createPhysicalAssessment = async (physicalAssessment: Omit<PhysicalAssessment, 'id'>): Promise<PhysicalAssessment> => {
  const { data, error } = await supabase.from('physical_assessments').insert(physicalAssessment).select().single();
  if (error) throw error;
  return data;
};

export const getAllPhysicalAssessments = async (): Promise<PhysicalAssessment[]> => {
  const { data, error } = await supabase.from('physical_assessments').select('*');
  if (error) throw error;
  return data;
};

export const getPhysicalAssessmentById = async (id: string): Promise<PhysicalAssessment | null> => {
  const { data, error } = await supabase.from('physical_assessments').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updatePhysicalAssessment = async (id: string, physicalAssessment: Partial<PhysicalAssessment>): Promise<PhysicalAssessment> => {
  const { data, error } = await supabase.from('physical_assessments').update(physicalAssessment).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deletePhysicalAssessment = async (id: string): Promise<void> => {
  const { error } = await supabase.from('physical_assessments').delete().eq('id', id);
  if (error) throw error;
};
