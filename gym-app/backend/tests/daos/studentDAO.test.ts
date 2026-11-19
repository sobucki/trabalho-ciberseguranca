
import { createStudent, getAllStudents, getStudentById, updateStudent, deleteStudent } from '../../src/daos/studentDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('studentDAO', () => {
  const mockStudent = {
    id: '1',
    user_id: '1',
    name: 'Test Student',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a student', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockStudent, error: null }),
        }),
      }),
    });
    const student = await createStudent({ user_id: '1', name: 'Test Student' });
    expect(student).toEqual(mockStudent);
    expect(supabase.from).toHaveBeenCalledWith('students');
    expect(supabase.from('students').insert).toHaveBeenCalledWith({ user_id: '1', name: 'Test Student' });
  });

  it('should get all students', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockStudent], error: null }),
    });
    const students = await getAllStudents();
    expect(students).toEqual([mockStudent]);
    expect(supabase.from).toHaveBeenCalledWith('students');
    expect(supabase.from('students').select).toHaveBeenCalledWith('*');
  });

  it('should get a student by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockStudent, error: null }),
        }),
      }),
    });
    const student = await getStudentById('1');
    expect(student).toEqual(mockStudent);
    expect(supabase.from).toHaveBeenCalledWith('students');
    expect(supabase.from('students').select).toHaveBeenCalledWith('*');
    expect(supabase.from('students').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update a student', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockStudent, error: null }),
          }),
        }),
      }),
    });
    const student = await updateStudent('1', { name: 'Updated Student' });
    expect(student).toEqual(mockStudent);
    expect(supabase.from).toHaveBeenCalledWith('students');
    expect(supabase.from('students').update).toHaveBeenCalledWith({ name: 'Updated Student' });
    expect(supabase.from('students').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete a student', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteStudent('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('students');
    expect(supabase.from('students').delete).toHaveBeenCalled();
    expect(supabase.from('students').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
