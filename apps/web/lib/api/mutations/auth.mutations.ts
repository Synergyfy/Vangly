import { mutationOptions } from "@tanstack/react-query";
import {
  forgotPin as forgotPinFn,
  login as loginFn,
  logout as logoutFn,
  resetPin as resetPinFn,
  setupPin as setupPinFn,
  verifyResetOtp as verifyResetOtpFn,
} from "../endpoints/auth";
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

export const authMutations = {
  login: () =>
    mutationOptions<{ user: User }, Error, LoginInput>({
      mutationFn: (input) => loginFn(input),
    }),
  logout: () =>
    mutationOptions<void, Error, void>({
      mutationFn: () => logoutFn(),
    }),
  forgotPin: () =>
    mutationOptions<ForgotPinResponse, Error, ForgotPinInput>({
      mutationFn: (input) => forgotPinFn(input),
    }),
  setupPin: () =>
    mutationOptions<void, Error, SetupPinInput>({
      mutationFn: (input) => setupPinFn(input),
    }),
  verifyResetOtp: () =>
    mutationOptions<VerifyResetOtpResponse, Error, VerifyResetOtpInput>({
      mutationFn: (input) => verifyResetOtpFn(input),
    }),
  resetPin: () =>
    mutationOptions<ResetPinResponse, Error, ResetPinInput>({
      mutationFn: (input) => resetPinFn(input),
    }),
};
