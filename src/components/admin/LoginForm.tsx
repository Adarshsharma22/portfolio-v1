"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, LogIn } from "lucide-react";
import { z } from "zod";
import { Button, Input, OrbitalRings } from "@/components/ui";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";

const loginFormSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type LoginFormValues = z.infer<typeof loginFormSchema>;

export function LoginForm() {
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError("");
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const json = (await response.json()) as {
        success?: boolean;
        error?: string;
      };

      if (!response.ok || !json.success) {
        setServerError(json.error || "Sign-in failed.");
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setServerError("Network error. Please try again.");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-6 sm:py-10 theme-transition">
      <div className="mb-4 flex w-full max-w-md justify-end">
        <ThemeSwitcher variant="editorial" />
      </div>

      <div
        className="editorial-frame relative w-full max-w-md p-5 sm:p-8"
        style={{ boxShadow: "var(--shadow-elevated)" }}
      >
        <OrbitalRings />

        <div className="relative z-10">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-border-default bg-surface text-accent">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </span>

          <p className="mt-5 font-mono text-xs text-fg-muted">
            ... /Admin access ...
          </p>
          <h1 className="mt-1 font-mono text-2xl font-semibold text-fg-primary">
            Portfolio CMS Sign In
          </h1>
          <p className="mt-2 text-xs leading-relaxed text-fg-secondary">
            Authorized administrator access only. Sessions are secured with
            HTTP-only cookies.
          </p>

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit)}
            className="mt-7 space-y-4"
          >
            <Input
              label="Email"
              type="email"
              placeholder="admin@example.com"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />

            <Input
              label="Password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />

            {serverError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl bg-status-danger px-3.5 py-2.5 text-xs text-status-danger-fg"
              >
                <span>{serverError}</span>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={isSubmitting}
              className="w-full"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>Sign In</span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
