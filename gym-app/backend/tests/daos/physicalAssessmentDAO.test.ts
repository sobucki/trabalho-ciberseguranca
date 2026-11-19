
import { createPhysicalAssessment, getAllPhysicalAssessments, getPhysicalAssessmentById, updatePhysicalAssessment, deletePhysicalAssessment } from '../../src/daos/physicalAssessmentDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('physicalAssessmentDAO', () => {
  const mockPhysicalAssessment = {
    id: '1',
    student_id: '1',
    date: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a physical assessment', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockPhysicalAssessment, error: null }),
        }),
      }),
    });
    const physicalAssessment = await createPhysicalAssessment({ student_id: '1', date: new Date() });
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
    expect(supabase.from).toHaveBeenCalledWith('physical_assessments');
    expect(supabase.from('physical_assessments').insert).toHaveBeenCalledWith({ student_id: '1', date: expect.any(Date) });
  });

  it('should get all physical assessments', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockPhysicalAssessment], error: null }),
    });
    const physicalAssessments = await getAllPhysicalAssessments();
    expect(physicalAssessments).toEqual([mockPhysicalAssessment]);
    expect(supabase.from).toHaveBeenCalledWith('physical_assessments');
    expect(supabase.from('physical_assessments').select).toHaveBeenCalledWith('*');
  });

  it('should get a physical assessment by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockPhysicalAssessment, error: null }),
        }),
      }),
    });
    const physicalAssessment = await getPhysicalAssessmentById('1');
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
    expect(supabase.from).toHaveBeenCalledWith('physical_assessments');
    expect(supabase.from('physical_assessments').select).toHaveBeenCalledWith('*');
    expect(supabase.from('physical_assessments').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update a physical assessment', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockPhysicalAssessment, error: null }),
          }),
        }),
      }),
    });
    const physicalAssessment = await updatePhysicalAssessment('1', { notes: 'Test notes' });
    expect(physicalAssessment).toEqual(mockPhysicalAssessment);
    expect(supabase.from).toHaveBeenCalledWith('physical_assessments');
    expect(supabase.from('physical_assessments').update).toHaveBeenCalledWith({ notes: 'Test notes' });
    expect(supabase.from('physical_assessments').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete a physical assessment', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deletePhysicalAssessment('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('physical_assessments');
    expect(supabase.from('physical_assessments').delete).toHaveBeenCalled();
    expect(supabase.from('physical_assessments').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
