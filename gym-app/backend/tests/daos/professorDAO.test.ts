
import { createProfessor, getAllProfessors, getProfessorById, updateProfessor, deleteProfessor } from '../../src/daos/professorDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('professorDAO', () => {
  const mockProfessor = {
    id: '1',
    user_id: '1',
    cref_number: '123456',
    phone: '1234567890',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a professor', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockProfessor, error: null }),
        }),
      }),
    });
    const professor = await createProfessor({ user_id: '1', cref_number: '123456', phone: '1234567890' });
    expect(professor).toEqual(mockProfessor);
    expect(supabase.from).toHaveBeenCalledWith('professors');
    expect(supabase.from('professors').insert).toHaveBeenCalledWith({ user_id: '1', cref_number: '123456', phone: '1234567890' });
  });

  it('should get all professors', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockProfessor], error: null }),
    });
    const professors = await getAllProfessors();
    expect(professors).toEqual([mockProfessor]);
    expect(supabase.from).toHaveBeenCalledWith('professors');
    expect(supabase.from('professors').select).toHaveBeenCalledWith('*');
  });

  it('should get a professor by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockProfessor, error: null }),
        }),
      }),
    });
    const professor = await getProfessorById('1');
    expect(professor).toEqual(mockProfessor);
    expect(supabase.from).toHaveBeenCalledWith('professors');
    expect(supabase.from('professors').select).toHaveBeenCalledWith('*');
    expect(supabase.from('professors').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update a professor', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockProfessor, error: null }),
          }),
        }),
      }),
    });
    const professor = await updateProfessor('1', { phone: '0987654321' });
    expect(professor).toEqual(mockProfessor);
    expect(supabase.from).toHaveBeenCalledWith('professors');
    expect(supabase.from('professors').update).toHaveBeenCalledWith({ phone: '0987654321' });
    expect(supabase.from('professors').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete a professor', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteProfessor('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('professors');
    expect(supabase.from('professors').delete).toHaveBeenCalled();
    expect(supabase.from('professors').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
