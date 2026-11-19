
import * as professorDAO from '../daos/professorDAO';
import { Professor } from '../models/Professor';

export const createProfessor = (professor: Omit<Professor, 'id'>): Promise<Professor> => professorDAO.createProfessor(professor);
export const getAllProfessors = (): Promise<Professor[]> => professorDAO.getAllProfessors();
export const getProfessorById = (id: string): Promise<Professor | null> => professorDAO.getProfessorById(id);
export const updateProfessor = (id: string, professor: Partial<Professor>): Promise<Professor> => professorDAO.updateProfessor(id, professor);
export const deleteProfessor = (id: string): Promise<void> => professorDAO.deleteProfessor(id);
