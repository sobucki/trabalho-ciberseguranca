
import * as eventService from '../../src/services/eventService';
import * as eventDAO from '../../src/daos/eventDAO';
import { Event } from '../../src/models/Event';

jest.mock('../../src/daos/eventDAO');

describe('eventService', () => {
  const mockEvent: Event = {
    id: '1',
    professor_id: '1',
    name: 'Test Event',
    date: new Date(),
  };

  it('should create an event', async () => {
    (eventDAO.createEvent as jest.Mock).mockResolvedValue(mockEvent);
    const event = await eventService.createEvent({ professor_id: '1', name: 'Test Event', date: new Date() });
    expect(event).toEqual(mockEvent);
  });

  it('should get all events', async () => {
    (eventDAO.getAllEvents as jest.Mock).mockResolvedValue([mockEvent]);
    const events = await eventService.getAllEvents();
    expect(events).toEqual([mockEvent]);
  });

  it('should get an event by id', async () => {
    (eventDAO.getEventById as jest.Mock).mockResolvedValue(mockEvent);
    const event = await eventService.getEventById('1');
    expect(event).toEqual(mockEvent);
  });

  it('should update an event', async () => {
    (eventDAO.updateEvent as jest.Mock).mockResolvedValue(mockEvent);
    const event = await eventService.updateEvent('1', { name: 'Updated Event' });
    expect(event).toEqual(mockEvent);
  });

  it('should delete an event', async () => {
    (eventDAO.deleteEvent as jest.Mock).mockResolvedValue(undefined);
    await expect(eventService.deleteEvent('1')).resolves.toBeUndefined();
  });
});
