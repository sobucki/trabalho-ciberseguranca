import { injectable } from 'tsyringe';
import { supabase } from '../../../../services/supabase';
import { User } from '../../../../models/User';
import { CreateUserDTO } from '../../dtos/createUserDTO';
import { UpdateUserDTO } from '../../dtos/updateUserDTO';
import { IUsersRepository } from '../IUsersRepository';

@injectable()
export class SupabaseUsersRepository implements IUsersRepository {
  async create(data: CreateUserDTO): Promise<User> {
    const { data: user, error } = await supabase
      .from('users')
      .insert(data)
      .select()
      .single();
    if (error) throw error;
    return user as User;
  }

  async findAll(): Promise<User[]> {
    const { data, error } = await supabase.from('users').select('*');
    if (error) throw error;
    return data as User[];
  }

  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as User | null;
  }

  async update(id: string, data: UpdateUserDTO): Promise<User> {
    const { data: user, error } = await supabase
      .from('users')
      .update(data)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return user as User;
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw error;
  }
}
