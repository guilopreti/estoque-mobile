import { UpdateUserDto, User } from "@/types";
import api from "./api";

export const userService = {
  async getAllUsers(): Promise<User[]> {
    const response = await api.get<User[]>("/users");
    return response.data;
  },

  async getUserById(id: number): Promise<User> {
    const response = await api.get<User>(`/users/${id}`);
    return response.data;
  },

  async updateUser(id: number, data: UpdateUserDto): Promise<User> {
    const response = await api.patch<{ message: string; user: User }>(
      `/users/${id}`,
      data
    );
    return response.data.user;
  },

  async deleteUser(id: number): Promise<void> {
    await api.delete(`/users/${id}`);
  },
};
