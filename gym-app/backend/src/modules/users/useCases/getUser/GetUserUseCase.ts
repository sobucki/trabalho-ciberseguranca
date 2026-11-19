import { inject, injectable } from 'tsyringe';
import { User } from '../../../../models/User';
import { IUsersRepository } from '../../repositories/IUsersRepository';

@injectable()
export class GetUserUseCase {
  constructor(
    @inject('UsersRepository') private usersRepository: IUsersRepository
  ) {}

  async execute(id: string): Promise<User | null> {
    return this.usersRepository.findById(id);
  }
}
