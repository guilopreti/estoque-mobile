import { CreateUserDto, LoginDto, LoginResponse, User } from "@/types";
import api from "./api";

export const authService = {
  async login(data: LoginDto): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/users/login", data);
    return response.data;
  },

  async register(data: CreateUserDto): Promise<User> {
    const response = await api.post<User>("/users", data);
    return response.data;
  },
};
