import type { z } from "zod";

import { loginSchema } from "@/schemas/login";
import { registerSchema } from "@/schemas/register";

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;

export type SignInInput = {
  email: string;
  password: string;
};

export type RegisterInput = Pick<RegisterValues, "name" | "email" | "password">;
