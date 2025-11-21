export interface User {
  id: number;
  name: string;
  email: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCategoryDto {
  name: string;
}

export interface UpdateCategoryDto {
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  quantity: number;
  category_id: number | null;
  category?: Category;
  created_at?: string;
  updated_at?: string;
}

export interface CreateProductDto {
  name: string;
  price: number;
  quantity?: number;
  category_id?: number | null;
}

export interface UpdateProductDto {
  name?: string;
  price?: number;
  quantity?: number;
  category_id?: number | null;
}

export interface UserActivity {
  id: number;
  user_id: number;
  user_name: string;
  action: "created" | "updated" | "deleted";

  product_id: number | null;
  category_id: number | null;

  entity_name: string;
  details: string;
  created_at: string;
}

export interface AuthContextData {
  user: User | null;
  token: string | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  updateUser: (userData: UpdateUserDto) => Promise<void>;
}
