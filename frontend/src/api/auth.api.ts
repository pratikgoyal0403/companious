import axios from "axios";
import { api } from "./axios";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  fullname: string;
  email: string;
  password: string;
  comparePassword: string;
}

export interface AuthUser {
  _id?: string;
  fullname?: string;
  email?: string;
}

export interface AuthResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
}

export const getApiErrorMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | { message?: string; error?: string }
      | undefined;
    return data?.message || data?.error || error.message || fallback;
  }
  if (error instanceof Error) {
    return error.message;
  }
  return fallback;
};

export const login = async (
  payload: LoginPayload,
): Promise<AuthResponse<AuthUser>> => {
  const { data } = await api.post<AuthResponse<AuthUser>>("/login", payload);
  return data;
};

export const signup = async (payload: SignupPayload): Promise<AuthResponse> => {
  const { data } = await api.post<AuthResponse>("/signup", payload);
  return data;
};

export const me = async () => {
  const response = await api.get("/me");
  console.log("response ", response);
  return response.data;
};
