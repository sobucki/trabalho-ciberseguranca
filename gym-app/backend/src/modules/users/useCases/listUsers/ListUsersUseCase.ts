import { inject, injectable } from 'tsyringe';
import { User } from '../../../../models/User';
import { IUsersRepository } from '../../repositories/IUsersRepository';

@injectable()
export class ListUsersUseCase {
  constructor(
    @inject('UsersRepository') private usersRepository: IUsersRepository
  ) {}

  async execute(): Promise<User[]> {
    return this.usersRepository.findAll();
  }
}
