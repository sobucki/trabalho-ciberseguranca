
import request from 'supertest';
import express from 'express';
import userRoutes from '../../src/routes/userRoutes';
import { container } from 'tsyringe';

const app = express();
app.use(express.json());
app.use('/api/users', userRoutes);

jest.mock('tsyringe', () => ({
  container: { resolve: jest.fn() },
  injectable: () => () => {},
  inject: () => () => {}
}));

describe('userRoutes', () => {
  const mockUser = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
    created_at: new Date().toISOString(),
  };

  it('should create a new user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const res = await request(app).post('/api/users').send({
      name: 'Test User',
      email: 'test@example.com',
      role: 'student',
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockUser);
  });

  it('should get all users', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue([mockUser]) });
    const res = await request(app).get('/api/users');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockUser]);
  });

  it('should get a user by id', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const res = await request(app).get('/api/users/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockUser);
  });

  it('should return 404 if user not found', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(null) });
    const res = await request(app).get('/api/users/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update a user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const res = await request(app).put('/api/users/1').send({
      name: 'Updated User',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockUser);
  });

  it('should delete a user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(undefined) });
    const res = await request(app).delete('/api/users/1');
    expect(res.statusCode).toEqual(204);
  });
});
