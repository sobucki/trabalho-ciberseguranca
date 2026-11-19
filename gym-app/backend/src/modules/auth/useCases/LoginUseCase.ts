import { inject, injectable } from "tsyringe";
import {
  IAuthRepository,
  IPasswordProvider,
} from "../repositories/IAuthRepository";
import { getDummyHash } from "../password";
import { AppError } from "../../../shared/http/security";
@injectable()
export class LoginUseCase {
  constructor(
    @inject("AuthRepository") private repository: IAuthRepository,
    @inject("PasswordProvider") private passwords: IPasswordProvider,
  ) {}
  async execute(email: string, password: string) {
    const user = await this.repository.findByEmail(email);
    const valid = await this.passwords.verify(
      user?.password_hash || (await getDummyHash()),
      password,
    );
    if (!user?.password_hash || !valid)
      throw new AppError(401, "E-mail ou senha inválidos.");
    return user;
  }
}
