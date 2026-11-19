
import request from 'supertest';
import express from 'express';
import studentRoutes from '../../src/routes/studentRoutes';
import * as studentService from '../../src/services/studentService';

const app = express();
app.use(express.json());
app.use('/api/students', studentRoutes);

jest.mock('../../src/services/studentService');

describe('studentRoutes', () => {
  const mockStudent = {
    id: '1',
    user_id: '1',
    name: 'Test Student',
  };

  it('should create a new student', async () => {
    (studentService.createStudent as jest.Mock).mockResolvedValue(mockStudent);
    const res = await request(app).post('/api/students').send({
      user_id: '1',
      name: 'Test Student',
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockStudent);
  });

  it('should get all students', async () => {
    (studentService.getAllStudents as jest.Mock).mockResolvedValue([mockStudent]);
    const res = await request(app).get('/api/students');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockStudent]);
  });

  it('should get a student by id', async () => {
    (studentService.getStudentById as jest.Mock).mockResolvedValue(mockStudent);
    const res = await request(app).get('/api/students/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockStudent);
  });

  it('should return 404 if student not found', async () => {
    (studentService.getStudentById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/students/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update a student', async () => {
    (studentService.updateStudent as jest.Mock).mockResolvedValue(mockStudent);
    const res = await request(app).put('/api/students/1').send({
      name: 'Updated Student',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockStudent);
  });

  it('should delete a student', async () => {
    (studentService.deleteStudent as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/students/1');
    expect(res.statusCode).toEqual(204);
  });
});
