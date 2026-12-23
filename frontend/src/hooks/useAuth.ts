import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  login,
  signup,
  type AuthResponse,
  type AuthUser,
  type LoginPayload,
  type SignupPayload,
} from "../api/auth.api";

export const AUTH_USER_QUERY_KEY = ["auth", "user"] as const;

export function useLoginMutation() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse<AuthUser>, unknown, LoginPayload>({
    mutationKey: ["auth", "login"],
    mutationFn: login,
    onSuccess: (response) => {
      if (response.data) {
        queryClient.setQueryData(AUTH_USER_QUERY_KEY, response.data);
      }
    },
  });
}

export function useSignupMutation() {
  return useMutation<AuthResponse, unknown, SignupPayload>({
    mutationKey: ["auth", "signup"],
    mutationFn: signup,
  });
}
