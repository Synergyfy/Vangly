import { api } from "../client";
import type {
  ForgotPinInput,
  ForgotPinResponse,
  LoginInput,
  ResetPinInput,
  ResetPinResponse,
  SetupPinInput,
  VerifyResetOtpInput,
  VerifyResetOtpResponse,
  User,
} from "@/types/api/auth";

export async function login(input: LoginInput): Promise<{ user: User }> {
  const { data } = await api.post<{ user: User }>("/api/auth/login", input);
  return data;
}

export async function me(): Promise<User> {
  const { data } = await api.get<User>("/api/auth/me");
  return data;
}

export async function logout(): Promise<void> {
  // The refresh cookie is sent automatically via withCredentials.
  // The server reads req.cookies.harvite_refresh to revoke the family,
  // then clears both cookies via Set-Cookie headers.
  await api.post<void>("/api/auth/logout", {});
}

export async function forgotPin(input: ForgotPinInput): Promise<ForgotPinResponse> {
  const { data } = await api.post<ForgotPinResponse>(
    "/api/auth/forgot-pin",
    input,
  );
  return data;
}

export async function setupPin(input: SetupPinInput): Promise<void> {
  await api.post("/api/auth/setup-pin", input);
}

export async function verifyResetOtp(input: VerifyResetOtpInput): Promise<VerifyResetOtpResponse> {
  const { data } = await api.post<VerifyResetOtpResponse>(
    "/api/auth/verify-reset-otp",
    input,
  );
  return data;
}

export async function resetPin(input: ResetPinInput): Promise<ResetPinResponse> {
  const { data } = await api.post<ResetPinResponse>(
    "/api/auth/reset-pin",
    input,
  );
  return data;
}
