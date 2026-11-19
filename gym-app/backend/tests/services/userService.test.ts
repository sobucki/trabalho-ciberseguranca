
import * as userService from '../../src/services/userService';
import { User } from '../../src/models/User';
import { container } from 'tsyringe';

jest.mock('tsyringe', () => ({
  container: { resolve: jest.fn() },
  injectable: () => () => {},
  inject: () => () => {}
}));

describe('userService', () => {
  const mockUser: User = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
    created_at: new Date(),
  };

  it('should create a user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const user = await userService.createUser({ name: 'Test User', email: 'test@example.com', role: 'student' });
    expect(user).toEqual(mockUser);
  });

  it('should get all users', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue([mockUser]) });
    const users = await userService.getAllUsers();
    expect(users).toEqual([mockUser]);
  });

  it('should get a user by id', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const user = await userService.getUserById('1');
    expect(user).toEqual(mockUser);
  });

  it('should update a user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(mockUser) });
    const user = await userService.updateUser('1', { name: 'Updated User' });
    expect(user).toEqual(mockUser);
  });

  it('should delete a user', async () => {
    (container.resolve as jest.Mock).mockReturnValue({ execute: jest.fn().mockResolvedValue(undefined) });
    await expect(userService.deleteUser('1')).resolves.toBeUndefined();
  });
});
