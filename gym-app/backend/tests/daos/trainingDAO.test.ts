
import { createTraining, getAllTrainings, getTrainingById, updateTraining, deleteTraining } from '../../src/daos/trainingDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('trainingDAO', () => {
  const mockTraining = {
    id: '1',
    student_id: '1',
    professor_id: '1',
    date: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a training', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockTraining, error: null }),
        }),
      }),
    });
    const training = await createTraining({ student_id: '1', professor_id: '1', date: new Date() });
    expect(training).toEqual(mockTraining);
    expect(supabase.from).toHaveBeenCalledWith('trainings');
    expect(supabase.from('trainings').insert).toHaveBeenCalledWith({ student_id: '1', professor_id: '1', date: expect.any(Date) });
  });

  it('should get all trainings', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockTraining], error: null }),
    });
    const trainings = await getAllTrainings();
    expect(trainings).toEqual([mockTraining]);
    expect(supabase.from).toHaveBeenCalledWith('trainings');
    expect(supabase.from('trainings').select).toHaveBeenCalledWith('*');
  });

  it('should get a training by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockTraining, error: null }),
        }),
      }),
    });
    const training = await getTrainingById('1');
    expect(training).toEqual(mockTraining);
    expect(supabase.from).toHaveBeenCalledWith('trainings');
    expect(supabase.from('trainings').select).toHaveBeenCalledWith('*');
    expect(supabase.from('trainings').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update a training', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockTraining, error: null }),
          }),
        }),
      }),
    });
    const training = await updateTraining('1', { details: 'Test details' });
    expect(training).toEqual(mockTraining);
    expect(supabase.from).toHaveBeenCalledWith('trainings');
    expect(supabase.from('trainings').update).toHaveBeenCalledWith({ details: 'Test details' });
    expect(supabase.from('trainings').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete a training', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteTraining('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('trainings');
    expect(supabase.from('trainings').delete).toHaveBeenCalled();
    expect(supabase.from('trainings').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
