
import { createUser, getAllUsers, getUserById, updateUser, deleteUser } from '../../src/daos/userDAO';
import { supabase } from '../../src/services/supabase';

jest.mock('../../src/services/supabase');

describe('userDAO', () => {
  const mockUser = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
    created_at: new Date(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a user', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      insert: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockUser, error: null }),
        }),
      }),
    });
    const user = await createUser({ name: 'Test User', email: 'test@example.com', role: 'student' });
    expect(user).toEqual(mockUser);
    expect(supabase.from).toHaveBeenCalledWith('users');
    expect(supabase.from('users').insert).toHaveBeenCalledWith({ name: 'Test User', email: 'test@example.com', role: 'student' });
  });

  it('should get all users', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({ data: [mockUser], error: null }),
    });
    const users = await getAllUsers();
    expect(users).toEqual([mockUser]);
    expect(supabase.from).toHaveBeenCalledWith('users');
    expect(supabase.from('users').select).toHaveBeenCalledWith('*');
  });

  it('should get a user by id', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      select: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({ data: mockUser, error: null }),
        }),
      }),
    });
    const user = await getUserById('1');
    expect(user).toEqual(mockUser);
    expect(supabase.from).toHaveBeenCalledWith('users');
    expect(supabase.from('users').select).toHaveBeenCalledWith('*');
    expect(supabase.from('users').select().eq).toHaveBeenCalledWith('id', '1');
  });

  it('should update a user', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      update: jest.fn().mockReturnValue({
        eq: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({ data: mockUser, error: null }),
          }),
        }),
      }),
    });
    const user = await updateUser('1', { name: 'Updated User' });
    expect(user).toEqual(mockUser);
    expect(supabase.from).toHaveBeenCalledWith('users');
    expect(supabase.from('users').update).toHaveBeenCalledWith({ name: 'Updated User' });
    expect(supabase.from('users').update(expect.any(Object)).eq).toHaveBeenCalledWith('id', '1');
  });

  it('should delete a user', async () => {
    (supabase.from as jest.Mock).mockReturnValue({
      delete: jest.fn().mockReturnValue({
        eq: jest.fn().mockResolvedValue({ error: null }),
      }),
    });
    await expect(deleteUser('1')).resolves.toBeUndefined();
    expect(supabase.from).toHaveBeenCalledWith('users');
    expect(supabase.from('users').delete).toHaveBeenCalled();
    expect(supabase.from('users').delete().eq).toHaveBeenCalledWith('id', '1');
  });
});
