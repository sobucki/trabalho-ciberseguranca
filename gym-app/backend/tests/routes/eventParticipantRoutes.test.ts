
import request from 'supertest';
import express from 'express';
import eventParticipantRoutes from '../../src/routes/eventParticipantRoutes';
import * as eventParticipantService from '../../src/services/eventParticipantService';

const app = express();
app.use(express.json());
app.use('/api/event-participants', eventParticipantRoutes);

jest.mock('../../src/services/eventParticipantService');

describe('eventParticipantRoutes', () => {
  const mockEventParticipant = {
    id: '1',
    event_id: '1',
    student_id: '1',
  };

  it('should create a new event participant', async () => {
    (eventParticipantService.createEventParticipant as jest.Mock).mockResolvedValue(mockEventParticipant);
    const res = await request(app).post('/api/event-participants').send({
      event_id: '1',
      student_id: '1',
    });
    expect(res.statusCode).toEqual(201);
    expect(res.body).toEqual(mockEventParticipant);
  });

  it('should get all event participants', async () => {
    (eventParticipantService.getAllEventParticipants as jest.Mock).mockResolvedValue([mockEventParticipant]);
    const res = await request(app).get('/api/event-participants');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual([mockEventParticipant]);
  });

  it('should get an event participant by id', async () => {
    (eventParticipantService.getEventParticipantById as jest.Mock).mockResolvedValue(mockEventParticipant);
    const res = await request(app).get('/api/event-participants/1');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockEventParticipant);
  });

  it('should return 404 if event participant not found', async () => {
    (eventParticipantService.getEventParticipantById as jest.Mock).mockResolvedValue(null);
    const res = await request(app).get('/api/event-participants/999');
    expect(res.statusCode).toEqual(404);
  });

  it('should update an event participant', async () => {
    (eventParticipantService.updateEventParticipant as jest.Mock).mockResolvedValue(mockEventParticipant);
    const res = await request(app).put('/api/event-participants/1').send({
      student_id: '2',
    });
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual(mockEventParticipant);
  });

  it('should delete an event participant', async () => {
    (eventParticipantService.deleteEventParticipant as jest.Mock).mockResolvedValue(undefined);
    const res = await request(app).delete('/api/event-participants/1');
    expect(res.statusCode).toEqual(204);
  });
});
