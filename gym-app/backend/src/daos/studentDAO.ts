
import { supabase } from '../services/supabase';
import { Student } from '../models/Student';

export const createStudent = async (student: Omit<Student, 'id'>): Promise<Student> => {
  const { data, error } = await supabase.from('students').insert(student).select().single();
  if (error) throw error;
  return data;
};

export const getAllStudents = async (): Promise<Student[]> => {
  const { data, error } = await supabase.from('students').select('*');
  if (error) throw error;
  return data;
};

export const getStudentById = async (id: string): Promise<Student | null> => {
  const { data, error } = await supabase.from('students').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
};

export const updateStudent = async (id: string, student: Partial<Student>): Promise<Student> => {
  const { data, error } = await supabase.from('students').update(student).eq('id', id).select().single();
  if (error) throw error;
  return data;
};

export const deleteStudent = async (id: string): Promise<void> => {
  const { error } = await supabase.from('students').delete().eq('id', id);
  if (error) throw error;
};
