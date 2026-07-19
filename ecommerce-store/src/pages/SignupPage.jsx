import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Eye, EyeOff, Check, X } from "lucide-react";
import { signupSchema } from "../utils/validation.js";
import { useAuthStore } from "../store/authStore.js";
import Button from "../components/Button.jsx";
import FormField, { inputClass } from "../components/FormField.jsx";

const PASSWORD_CHECKS = [
  { label: "8+ characters", test: (v) => v.length >= 8 },
  { label: "Uppercase letter", test: (v) => /[A-Z]/.test(v) },
  { label: "Lowercase letter", test: (v) => /[a-z]/.test(v) },
  { label: "Number", test: (v) => /[0-9]/.test(v) },
  { label: "Special character", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

export default function SignupPage() {
  const [showPassword, setShowPassword] = useState(false);
  const signup = useAuthStore((s) => s.signup);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(signupSchema) });

  const password = watch("password", "");

  async function onSubmit(values) {
    const result = await signup(values);
    if (result.ok) {
      toast.success("Account created — welcome to Aisle!");
      navigate("/", { replace: true });
    } else {
      setError("email", { message: result.error });
      toast.error(result.error);
    }
  }

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md flex-col justify-center px-4 py-16">
      <h1 className="text-2xl font-bold">Create your account</h1>
      <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
        Join Aisle to save your wishlist, track orders, and check out faster.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <FormField label="First name" error={errors.firstName?.message}>
            <input className={inputClass} placeholder="Jordan" {...register("firstName")} />
          </FormField>
          <FormField label="Last name" error={errors.lastName?.message}>
            <input className={inputClass} placeholder="Lee" {...register("lastName")} />
          </FormField>
        </div>

        <FormField label="Email" error={errors.email?.message}>
          <input type="email" className={inputClass} placeholder="you@example.com" {...register("email")} />
        </FormField>

        <FormField label="Password">
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              className={`${inputClass} pr-10`}
              placeholder="••••••••"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
            {PASSWORD_CHECKS.map((check) => {
              const passed = check.test(password);
              return (
                <li key={check.label} className={`flex items-center gap-1.5 text-xs ${passed ? "text-emerald-600 dark:text-emerald-400" : "text-neutral-400"}`}>
                  {passed ? <Check size={12} /> : <X size={12} />}
                  {check.label}
                </li>
              );
            })}
          </ul>
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <input type={showPassword ? "text" : "password"} className={inputClass} placeholder="••••••••" {...register("confirmPassword")} />
        </FormField>

        <Button type="submit" className="w-full" disabled={isSubmitting}>
          {isSubmitting ? "Creating account…" : "Create account"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-brand-600 hover:underline dark:text-brand-400">
          Log in
        </Link>
      </p>
    </div>
  );
}
