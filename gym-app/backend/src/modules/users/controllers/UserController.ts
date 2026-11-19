import { visible } from "../../../shared/http/security";
import { Request, Response } from "express";
import { container } from "tsyringe";
import { createUserSchema } from "../dtos/createUserDTO";
import { updateUserSchema } from "../dtos/updateUserDTO";
import { CreateUserUseCase } from "../useCases/createUser/CreateUserUseCase";
import { ListUsersUseCase } from "../useCases/listUsers/ListUsersUseCase";
import { GetUserUseCase } from "../useCases/getUser/GetUserUseCase";
import { UpdateUserUseCase } from "../useCases/updateUser/UpdateUserUseCase";
import { DeleteUserUseCase } from "../useCases/deleteUser/DeleteUserUseCase";

export class UserController {
  async create(req: Request, res: Response): Promise<Response> {
    const data = createUserSchema.parse(req.body);
    const useCase = container.resolve(CreateUserUseCase);
    const result = await useCase.execute(data);
    return res.status(201).json(result);
  }

  async list(_: Request, res: Response): Promise<Response> {
    const useCase = container.resolve(ListUsersUseCase);
    const result = await useCase.execute();
    return res.json(visible(res, result));
  }

  async show(req: Request, res: Response): Promise<Response> {
    const useCase = container.resolve(GetUserUseCase);
    const user = await useCase.execute(req.params.id);
    if (!user) {
      return res.status(404).send("User not found");
    }
    return res.json(user);
  }

  async update(req: Request, res: Response): Promise<Response> {
    const data = updateUserSchema.parse(req.body);
    const useCase = container.resolve(UpdateUserUseCase);
    const result = await useCase.execute(req.params.id, data);
    return res.json(result);
  }

  async delete(req: Request, res: Response): Promise<Response> {
    const useCase = container.resolve(DeleteUserUseCase);
    await useCase.execute(req.params.id);
    return res.status(204).send();
  }
}
