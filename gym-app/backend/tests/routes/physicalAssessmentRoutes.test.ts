
import request from 'supertest';
import express from 'express';
import physicalAssessmentRoutes from '../../src/routes/physicalAssessmentRoutes';
import * as physicalAssessmentService from '../../src/services/physicalAssessmentService';

const app = express();
app.use(express.json());
app.use('/api/physical-assessments', physicalAssessmentRoutes);

jest.mock('../../src/services/physicalAssessmentService');

describe('physicalAssessmentRoutes', () => {
  const mockPhysicalAssessment = {
    id: '1',
    student_id: '1',
    date: new Date().toISOString(),
  };

  it('should create a new physical assessment', async () => {
    (physicalAssessmentService.createPhysicalAssessment as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const res = await request(app).post('/api/physical-assessments').send({
      student_id: '1',
      date: new Date(),
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockPhysicalAssessment);
  });

  it('should get all physical assessments', async () => {
    (physicalAssessmentService.getAllPhysicalAssessments as jest.Mock).mockResolvedValue([mockPhysicalAssessment]);
    const res = await request(app).get('/api/physical-assessments');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockPhysicalAssessment]);
  });

  it('should get a physical assessment by id', async () => {
    (physicalAssessmentService.getPhysicalAssessmentById as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const res = await request(app).get('/api/physical-assessments/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockPhysicalAssessment);
  });

  it('should return 404 if physical assessment not found', async () => {
    (physicalAssessmentService.getPhysicalAssessmentById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/physical-assessments/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update a physical assessment', async () => {
    (physicalAssessmentService.updatePhysicalAssessment as jest.Mock).mockResolvedValue(mockPhysicalAssessment);
    const res = await request(app).put('/api/physical-assessments/1').send({
      notes: 'Test notes',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockPhysicalAssessment);
  });

  it('should delete a physical assessment', async () => {
    (physicalAssessmentService.deletePhysicalAssessment as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/physical-assessments/1');
    expect(res.statusCode).toEqual(204);
  });
});
