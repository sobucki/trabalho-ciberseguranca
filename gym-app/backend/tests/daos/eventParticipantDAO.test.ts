
import { createEventParticipant, getAllEventParticipants, getEventParticipantById, updateEventParticipant, deleteEventParticipant } from '../../src/daos/eventParticipantDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('eventParticipantDAO', () => {
  const mockEventParticipant = {
    id: '1',
    event_id: '1',
    student_id: '1',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create an event participant', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockEventParticipant, error: null }),
        }),
      }),
    });
    const eventParticipant = await createEventParticipant({ event_id: '1', student_id: '1' });
    expect(eventParticipant).toEqual(mockEventParticipant);
    expect(supabase.from).toHaveBeenCalledWith('event_participants');
    expect(supabase.from('event_participants').insert).toHaveBeenCalledWith({ event_id: '1', student_id: '1' });
  });

  it('should get all event participants', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockEventParticipant], error: null }),
    });
    const eventParticipants = await getAllEventParticipants();
    expect(eventParticipants).toEqual([mockEventParticipant]);
    expect(supabase.from).toHaveBeenCalledWith('event_participants');
    expect(supabase.from('event_participants').select).toHaveBeenCalledWith('*');
  });

  it('should get an event participant by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockEventParticipant, error: null }),
        }),
      }),
    });
    const eventParticipant = await getEventParticipantById('1');
    expect(eventParticipant).toEqual(mockEventParticipant);
    expect(supabase.from).toHaveBeenCalledWith('event_participants');
    expect(supabase.from('event_participants').select).toHaveBeenCalledWith('*');
    expect(supabase.from('event_participants').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update an event participant', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockEventParticipant, error: null }),
          }),
        }),
      }),
    });
    const eventParticipant = await updateEventParticipant('1', { student_id: '2' });
    expect(eventParticipant).toEqual(mockEventParticipant);
    expect(supabase.from).toHaveBeenCalledWith('event_participants');
    expect(supabase.from('event_participants').update).toHaveBeenCalledWith({ student_id: '2' });
    expect(supabase.from('event_participants').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete an event participant', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteEventParticipant('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('event_participants');
    expect(supabase.from('event_participants').delete).toHaveBeenCalled();
    expect(supabase.from('event_participants').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
