import { inject, injectable } from "tsyringe";
import { User } from "../../../../models/User";
import { UpdateUserDTO } from "../../dtos/updateUserDTO";
import { IUsersRepository } from "../../repositories/IUsersRepository";

@injectable()
export class UpdateUserUseCase {
  constructor(
    @inject("UsersRepository")
    private readonly usersRepository: IUsersRepository
  ) {}

  async execute(id: string, data: UpdateUserDTO): Promise<User> {
    return this.usersRepository.update(id, data);
  }
}
