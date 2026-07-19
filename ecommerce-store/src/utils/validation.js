import { z } from "zod";

const passwordRules = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must include an uppercase letter")
  .regex(/[a-z]/, "Password must include a lowercase letter")
  .regex(/[0-9]/, "Password must include a number")
  .regex(/[^A-Za-z0-9]/, "Password must include a special character");

export const signupSchema = z
  .object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
    password: passwordRules,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
  remember: z.boolean().optional(),
});

export const addressSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  phone: z.string().min(7, "Enter a valid phone number"),
  line1: z.string().min(1, "Address is required"),
  line2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  zip: z.string().min(3, "ZIP / postal code is required"),
  country: z.string().min(1, "Country is required"),
});

export const paymentSchema = z.object({
  method: z.enum(["card", "cod"]),
  cardName: z.string().optional(),
  cardNumber: z.string().optional(),
  expiry: z.string().optional(),
  cvc: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.method !== "card") return;
  if (!data.cardName?.trim()) {
    ctx.addIssue({ code: "custom", path: ["cardName"], message: "Name on card is required" });
  }
  if (!/^\d{13,19}$/.test((data.cardNumber || "").replace(/\s/g, ""))) {
    ctx.addIssue({ code: "custom", path: ["cardNumber"], message: "Enter a valid card number" });
  }
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.expiry || "")) {
    ctx.addIssue({ code: "custom", path: ["expiry"], message: "Use MM/YY format" });
  }
  if (!/^\d{3,4}$/.test(data.cvc || "")) {
    ctx.addIssue({ code: "custom", path: ["cvc"], message: "Enter a valid CVC" });
  }
});

export const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordRules,
    confirmNewPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Passwords do not match",
    path: ["confirmNewPassword"],
  });
