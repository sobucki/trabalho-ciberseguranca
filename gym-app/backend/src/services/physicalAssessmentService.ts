
import * as physicalAssessmentDAO from '../daos/physicalAssessmentDAO';
import { PhysicalAssessment } from '../models/PhysicalAssessment';

export const createPhysicalAssessment = (physicalAssessment: Omit<PhysicalAssessment, 'id'>): Promise<PhysicalAssessment> => physicalAssessmentDAO.createPhysicalAssessment(physicalAssessment);
export const getAllPhysicalAssessments = (): Promise<PhysicalAssessment[]> => physicalAssessmentDAO.getAllPhysicalAssessments();
export const getPhysicalAssessmentById = (id: string): Promise<PhysicalAssessment | null> => physicalAssessmentDAO.getPhysicalAssessmentById(id);
export const updatePhysicalAssessment = (id: string, physicalAssessment: Partial<PhysicalAssessment>): Promise<PhysicalAssessment> => physicalAssessmentDAO.updatePhysicalAssessment(id, physicalAssessment);
export const deletePhysicalAssessment = (id: string): Promise<void> => physicalAssessmentDAO.deletePhysicalAssessment(id);
