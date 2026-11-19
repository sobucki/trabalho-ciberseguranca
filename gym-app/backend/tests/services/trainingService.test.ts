
import * as trainingService from '../../src/services/trainingService';
import * as trainingDAO from '../../src/daos/trainingDAO';
import { Training } from '../../src/models/Training';

jest.mock('../../src/daos/trainingDAO');

describe('trainingService', () => {
  const mockTraining: Training = {
    id: '1',
    student_id: '1',
    professor_id: '1',
    date: new Date(),
  };

  it('should create a training', async () => {
    (trainingDAO.createTraining as jest.Mock).mockResolvedValue(mockTraining);
    const training = await trainingService.createTraining({ student_id: '1', professor_id: '1', date: new Date() });
    expect(training).toEqual(mockTraining);
  });

  it('should get all trainings', async () => {
    (trainingDAO.getAllTrainings as jest.Mock).mockResolvedValue([mockTraining]);
    const trainings = await trainingService.getAllTrainings();
    expect(trainings).toEqual([mockTraining]);
  });

  it('should get a training by id', async () => {
    (trainingDAO.getTrainingById as jest.Mock).mockResolvedValue(mockTraining);
    const training = await trainingService.getTrainingById('1');
    expect(training).toEqual(mockTraining);
  });

  it('should update a training', async () => {
    (trainingDAO.updateTraining as jest.Mock).mockResolvedValue(mockTraining);
    const training = await trainingService.updateTraining('1', { details: 'Test details' });
    expect(training).toEqual(mockTraining);
  });

  it('should delete a training', async () => {
    (trainingDAO.deleteTraining as jest.Mock).mockResolvedValue(undefined);
    await expect(trainingService.deleteTraining('1')).resolves.toBeUndefined();
  });
});
