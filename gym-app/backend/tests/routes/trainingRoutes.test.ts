
import request from 'supertest';
import express from 'express';
import trainingRoutes from '../../src/routes/trainingRoutes';
import * as trainingService from '../../src/services/trainingService';

const app = express();
app.use(express.json());
app.use('/api/trainings', trainingRoutes);

jest.mock('../../src/services/trainingService');

describe('trainingRoutes', () => {
  const mockTraining = {
    id: '1',
    student_id: '1',
    professor_id: '1',
    date: new Date().toISOString(),
  };

  it('should create a new training', async () => {
    (trainingService.createTraining as jest.Mock).mockResolvedValue(mockTraining);
    const res = await request(app).post('/api/trainings').send({
      student_id: '1',
      professor_id: '1',
      date: new Date(),
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockTraining);
  });

  it('should get all trainings', async () => {
    (trainingService.getAllTrainings as jest.Mock).mockResolvedValue([mockTraining]);
    const res = await request(app).get('/api/trainings');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockTraining]);
  });

  it('should get a training by id', async () => {
    (trainingService.getTrainingById as jest.Mock).mockResolvedValue(mockTraining);
    const res = await request(app).get('/api/trainings/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockTraining);
  });

  it('should return 404 if training not found', async () => {
    (trainingService.getTrainingById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/trainings/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update a training', async () => {
    (trainingService.updateTraining as jest.Mock).mockResolvedValue(mockTraining);
    const res = await request(app).put('/api/trainings/1').send({
      details: 'Test details',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockTraining);
  });

  it('should delete a training', async () => {
    (trainingService.deleteTraining as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/trainings/1');
    expect(res.statusCode).toEqual(204);
  });
});
