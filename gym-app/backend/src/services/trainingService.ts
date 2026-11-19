
import * as trainingDAO from '../daos/trainingDAO';
import { Training } from '../models/Training';

export const createTraining = (training: Omit<Training, 'id'>): Promise<Training> => trainingDAO.createTraining(training);
export const getAllTrainings = (): Promise<Training[]> => trainingDAO.getAllTrainings();
export const getTrainingById = (id: string): Promise<Training | null> => trainingDAO.getTrainingById(id);
export const updateTraining = (id: string, training: Partial<Training>): Promise<Training> => trainingDAO.updateTraining(id, training);
export const deleteTraining = (id: string): Promise<void> => trainingDAO.deleteTraining(id);
