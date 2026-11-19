
import * as eventParticipantService from '../../src/services/eventParticipantService';
import * as eventParticipantDAO from '../../src/daos/eventParticipantDAO';
import { EventParticipant } from '../../src/models/EventParticipant';

jest.mock('../../src/daos/eventParticipantDAO');

describe('eventParticipantService', () => {
  const mockEventParticipant: EventParticipant = {
    id: '1',
    event_id: '1',
    student_id: '1',
  };

  it('should create an event participant', async () => {
    (eventParticipantDAO.createEventParticipant as jest.Mock).mockResolvedValue(mockEventParticipant);
    const eventParticipant = await eventParticipantService.createEventParticipant({ event_id: '1', student_id: '1' });
    expect(eventParticipant).toEqual(mockEventParticipant);
  });

  it('should get all event participants', async () => {
    (eventParticipantDAO.getAllEventParticipants as jest.Mock).mockResolvedValue([mockEventParticipant]);
    const eventParticipants = await eventParticipantService.getAllEventParticipants();
    expect(eventParticipants).toEqual([mockEventParticipant]);
  });

  it('should get an event participant by id', async () => {
    (eventParticipantDAO.getEventParticipantById as jest.Mock).mockResolvedValue(mockEventParticipant);
    const eventParticipant = await eventParticipantService.getEventParticipantById('1');
    expect(eventParticipant).toEqual(mockEventParticipant);
  });

  it('should update an event participant', async () => {
    (eventParticipantDAO.updateEventParticipant as jest.Mock).mockResolvedValue(mockEventParticipant);
    const eventParticipant = await eventParticipantService.updateEventParticipant('1', { student_id: '2' });
    expect(eventParticipant).toEqual(mockEventParticipant);
  });

  it('should delete an event participant', async () => {
    (eventParticipantDAO.deleteEventParticipant as jest.Mock).mockResolvedValue(undefined);
    await expect(eventParticipantService.deleteEventParticipant('1')).resolves.toBeUndefined();
  });
});
