
import request from 'supertest';
import express from 'express';
import professorRoutes from '../../src/routes/professorRoutes';
import * as professorService from '../../src/services/professorService';

const app = express();
app.use(express.json());
app.use('/api/professors', professorRoutes);

jest.mock('../../src/services/professorService');

describe('professorRoutes', () => {
  const mockProfessor = {
    id: '1',
    user_id: '1',
    cref_number: '123456',
    phone: '1234567890',
  };

  it('should create a new professor', async () => {
    (professorService.createProfessor as jest.Mock).mockResolvedValue(mockProfessor);
    const res = await request(app).post('/api/professors').send({
      user_id: '1',
      cref_number: '123456',
      phone: '1234567890',
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockProfessor);
  });

  it('should get all professors', async () => {
    (professorService.getAllProfessors as jest.Mock).mockResolvedValue([mockProfessor]);
    const res = await request(app).get('/api/professors');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockProfessor]);
  });

  it('should get a professor by id', async () => {
    (professorService.getProfessorById as jest.Mock).mockResolvedValue(mockProfessor);
    const res = await request(app).get('/api/professors/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockProfessor);
  });

  it('should return 404 if professor not found', async () => {
    (professorService.getProfessorById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/professors/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update a professor', async () => {
    (professorService.updateProfessor as jest.Mock).mockResolvedValue(mockProfessor);
    const res = await request(app).put('/api/professors/1').send({
      phone: '0987654321',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockProfessor);
  });

  it('should delete a professor', async () => {
    (professorService.deleteProfessor as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/professors/1');
    expect(res.statusCode).toEqual(204);
  });
});
