import { container } from "tsyringe";
import { IUsersRepository } from "../../modules/users/repositories/IUsersRepository";
import { SupabaseUsersRepository } from "../../modules/users/repositories/implementations/SupabaseUsersRepository";

container.registerSingleton<IUsersRepository>(
  "UsersRepository",
  SupabaseUsersRepository,
);

import { LocalAuthRepository } from "../../modules/auth/repositories/LocalAuthRepository";
import { passwordProvider } from "../../modules/auth/password";
container.registerSingleton("AuthRepository", LocalAuthRepository);
container.registerInstance("PasswordProvider", passwordProvider);

import { LocalStudentRegistrationRepository } from "../../modules/students/LocalStudentRegistrationRepository";
container.registerSingleton(
  "StudentRegistrationRepository",
  LocalStudentRegistrationRepository,
);
