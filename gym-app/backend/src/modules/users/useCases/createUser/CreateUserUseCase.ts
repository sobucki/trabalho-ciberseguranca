import { inject, injectable } from 'tsyringe';
import { User } from '../../../../models/User';
import { CreateUserDTO } from '../../dtos/createUserDTO';
import { IUsersRepository } from '../../repositories/IUsersRepository';

@injectable()
export class CreateUserUseCase {
  constructor(
    @inject('UsersRepository') private usersRepository: IUsersRepository
  ) {}

  async execute(data: CreateUserDTO): Promise<User> {
    const user = await this.usersRepository.create(data);
    return user;
  }
}
