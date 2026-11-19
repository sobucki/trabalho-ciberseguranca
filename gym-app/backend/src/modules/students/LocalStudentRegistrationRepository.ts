import { injectable } from "tsyringe";
import { localStore } from "../../services/localStore";
import { AppError } from "../../shared/http/security";
import { IStudentRegistrationRepository } from "./RegisterStudentUseCase";
@injectable()
export class LocalStudentRegistrationRepository implements IStudentRegistrationRepository {
  register(input: Parameters<IStudentRegistrationRepository["register"]>[0]) {
    return localStore.transaction(() => {
      const { email, ...student } = input;
      const existing = localStore
        .from("users")
        .select("*")
        .eq("email", email)
        .single().data;
      if (
        existing &&
        (existing.role !== "student" ||
          localStore
            .from("students")
            .select("*")
            .eq("user_id", existing.id)
            .single().data)
      )
        throw new AppError(409, "E-mail já cadastrado.");
      // A ficha nasce com identidade, mas sem senha: não há cadastro público nem senha padrão.
      const user =
        existing ||
        localStore
          .from("users")
          .insert({ name: student.name, email, role: "student" })
          .select()
          .single().data;
      return localStore
        .from("students")
        .insert({ ...student, user_id: user.id })
        .select()
        .single().data;
    });
  }
}
