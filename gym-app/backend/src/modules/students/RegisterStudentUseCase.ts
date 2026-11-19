import { inject, injectable } from "tsyringe";
import { Student } from "../../models/Student";
export interface IStudentRegistrationRepository {
  register(input: Omit<Student, "id" | "user_id"> & { email: string }): Student;
}
@injectable()
export class RegisterStudentUseCase {
  constructor(
    @inject("StudentRegistrationRepository")
    private repository: IStudentRegistrationRepository,
  ) {}
  execute(input: Omit<Student, "id" | "user_id"> & { email: string }) {
    return this.repository.register(input);
  }
}
