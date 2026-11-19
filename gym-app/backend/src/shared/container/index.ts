import { container } from 'tsyringe';
import { IUsersRepository } from '../../modules/users/repositories/IUsersRepository';
import { SupabaseUsersRepository } from '../../modules/users/repositories/implementations/SupabaseUsersRepository';

container.registerSingleton<IUsersRepository>('UsersRepository', SupabaseUsersRepository);
