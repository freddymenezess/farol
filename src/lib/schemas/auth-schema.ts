import { z } from "zod"

export const loginSchema = z.object({
  email: z.email("invalidEmailAddress"),
  password: z.string().nonempty("passwordRequired"),
})

export const registerSchema = z
  .object({
    email: z.email("invalidEmailAddress"),
    password: z.string().min(8, "tooSmall"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["password"],
    message: "passwordNoMatch",
  })

export const resetSchema = z
  .object({
    password: z.string().min(8, "tooSmall"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "passwordNoMatch",
    path: ["password"],
  })
