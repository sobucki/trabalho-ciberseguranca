
import { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent } from '../../src/daos/eventDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('eventDAO', () => {
  const mockEvent = {
    id: '1',
    professor_id: '1',
    name: 'Test Event',
    date: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create an event', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockEvent, error: null }),
        }),
      }),
    });
    const event = await createEvent({ professor_id: '1', name: 'Test Event', date: new Date() });
    expect(event).toEqual(mockEvent);
    expect(supabase.from).toHaveBeenCalledWith('events');
    expect(supabase.from('events').insert).toHaveBeenCalledWith({ professor_id: '1', name: 'Test Event', date: expect.any(Date) });
  });

  it('should get all events', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockEvent], error: null }),
    });
    const events = await getAllEvents();
    expect(events).toEqual([mockEvent]);
    expect(supabase.from).toHaveBeenCalledWith('events');
    expect(supabase.from('events').select).toHaveBeenCalledWith('*');
  });

  it('should get an event by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockEvent, error: null }),
        }),
      }),
    });
    const event = await getEventById('1');
    expect(event).toEqual(mockEvent);
    expect(supabase.from).toHaveBeenCalledWith('events');
    expect(supabase.from('events').select).toHaveBeenCalledWith('*');
    expect(supabase.from('events').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update an event', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockEvent, error: null }),
          }),
        }),
      }),
    });
    const event = await updateEvent('1', { name: 'Updated Event' });
    expect(event).toEqual(mockEvent);
    expect(supabase.from).toHaveBeenCalledWith('events');
    expect(supabase.from('events').update).toHaveBeenCalledWith({ name: 'Updated Event' });
    expect(supabase.from('events').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete an event', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteEvent('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('events');
    expect(supabase.from('events').delete).toHaveBeenCalled();
    expect(supabase.from('events').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
