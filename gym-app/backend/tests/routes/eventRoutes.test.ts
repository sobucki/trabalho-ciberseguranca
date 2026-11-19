
import request from 'supertest';
import express from 'express';
import eventRoutes from '../../src/routes/eventRoutes';
import * as eventService from '../../src/services/eventService';

const app = express();
app.use(express.json());
app.use('/api/events', eventRoutes);

jest.mock('../../src/services/eventService');

describe('eventRoutes', () => {
  const mockEvent = {
    id: '1',
    professor_id: '1',
    name: 'Test Event',
    date: new Date().toISOString(),
  };

  it('should create a new event', async () => {
    (eventService.createEvent as jest.Mock).mockResolvedValue(mockEvent);
    const res = await request(app).post('/api/events').send({
      professor_id: '1',
      name: 'Test Event',
      date: new Date(),
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockEvent);
  });

  it('should get all events', async () => {
    (eventService.getAllEvents as jest.Mock).mockResolvedValue([mockEvent]);
    const res = await request(app).get('/api/events');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockEvent]);
  });

  it('should get an event by id', async () => {
    (eventService.getEventById as jest.Mock).mockResolvedValue(mockEvent);
    const res = await request(app).get('/api/events/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockEvent);
  });

  it('should return 404 if event not found', async () => {
    (eventService.getEventById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/events/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update an event', async () => {
    (eventService.updateEvent as jest.Mock).mockResolvedValue(mockEvent);
    const res = await request(app).put('/api/events/1').send({
      name: 'Updated Event',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockEvent);
  });

  it('should delete an event', async () => {
    (eventService.deleteEvent as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/events/1');
    expect(res.statusCode).toEqual(204);
  });
});
