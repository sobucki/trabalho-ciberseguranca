import { injectable } from "tsyringe";
import { supabase } from "../../../services/supabase";
import { IAuthRepository } from "./IAuthRepository";
@injectable()
export class LocalAuthRepository implements IAuthRepository {
  async findByEmail(email: string) {
    const { data } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .single();
    return data;
  }
}
