
import { container } from 'tsyringe';
import { User } from '../models/User';
import { CreateUserDTO } from '../modules/users/dtos/createUserDTO';
import { UpdateUserDTO } from '../modules/users/dtos/updateUserDTO';
import { CreateUserUseCase } from '../modules/users/useCases/createUser/CreateUserUseCase';
import { ListUsersUseCase } from '../modules/users/useCases/listUsers/ListUsersUseCase';
import { GetUserUseCase } from '../modules/users/useCases/getUser/GetUserUseCase';
import { UpdateUserUseCase } from '../modules/users/useCases/updateUser/UpdateUserUseCase';
import { DeleteUserUseCase } from '../modules/users/useCases/deleteUser/DeleteUserUseCase';

export const createUser = (user: CreateUserDTO): Promise<User> => {
  const useCase = container.resolve(CreateUserUseCase);
  return useCase.execute(user);
};

export const getAllUsers = (): Promise<User[]> => {
  const useCase = container.resolve(ListUsersUseCase);
  return useCase.execute();
};

export const getUserById = (id: string): Promise<User | null> => {
  const useCase = container.resolve(GetUserUseCase);
  return useCase.execute(id);
};

export const updateUser = (id: string, user: UpdateUserDTO): Promise<User> => {
  const useCase = container.resolve(UpdateUserUseCase);
  return useCase.execute(id, user);
};

export const deleteUser = (id: string): Promise<void> => {
  const useCase = container.resolve(DeleteUserUseCase);
  return useCase.execute(id);
};
