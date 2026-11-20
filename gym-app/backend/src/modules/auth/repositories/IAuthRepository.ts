import { User } from "../../../models/User";
export interface IAuthRepository {
  findByEmail(email: string): Promise<User | null>;
}
export interface IPasswordProvider {
  verify(hash: string | undefined, password: string): Promise<boolean>;
}
