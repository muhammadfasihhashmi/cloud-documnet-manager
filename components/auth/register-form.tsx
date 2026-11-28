"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { PasswordInput } from "@/components/auth/password-input";
import { useRegister } from "@/hooks/use-register";
import { useSignIn } from "@/hooks/use-sign-in";
import { registerSchema } from "@/schemas/register";
import type { RegisterValues } from "@/types/auth";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";

export function RegisterForm() {
  const router = useRouter();
  const { mutate: register, isPending: isRegistering } = useRegister();
  const { mutate: signIn, isPending: isSigningIn } = useSignIn();
  const submitting = isRegistering || isSigningIn;
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(values: RegisterValues) {
    register(
      {
        name: values.name,
        email: values.email,
        password: values.password,
      },
      {
        onSuccess: () => {
          toast.success("Registration successful.", { id: "register-status" });
          signIn(
            {
              email: values.email,
              password: values.password,
            },
            {
              onSuccess: () => {
                router.push("/");
                router.refresh();
              },
              onError: () => {
                toast.error(
                  "Your account was created. Sign in to continue.",
                  { id: "register-status" },
                );
              },
            },
          );
        },
        onError: (registerError) => {
          toast.error(registerError.message, { id: "register-status" });
        },
      },
    );
  }

  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Create your account</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Enter your details below to create your CloudDesk account
          </p>
        </div>
        <Field data-invalid={form.formState.errors.name ? true : undefined}>
          <FieldLabel htmlFor="name">Name</FieldLabel>
          <Input
            id="name"
            type="text"
            autoComplete="name"
            disabled={submitting}
            aria-invalid={Boolean(form.formState.errors.name)}
            {...form.register("name")}
          />
          <FieldError errors={[{ message: form.formState.errors.name?.message }]} />
        </Field>
        <Field data-invalid={form.formState.errors.email ? true : undefined}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="m@example.com"
            autoComplete="email"
            disabled={submitting}
            aria-invalid={Boolean(form.formState.errors.email)}
            {...form.register("email")}
          />
          <FieldError errors={[{ message: form.formState.errors.email?.message }]} />
        </Field>
        <Field data-invalid={form.formState.errors.password ? true : undefined}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            disabled={submitting}
            aria-invalid={Boolean(form.formState.errors.password)}
            {...form.register("password")}
          />
          <FieldError
            errors={[{ message: form.formState.errors.password?.message }]}
          />
        </Field>
        <Field
          data-invalid={form.formState.errors.confirmPassword ? true : undefined}
        >
          <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            disabled={submitting}
            aria-invalid={Boolean(form.formState.errors.confirmPassword)}
            {...form.register("confirmPassword")}
          />
          <FieldError
            errors={[{ message: form.formState.errors.confirmPassword?.message }]}
          />
        </Field>
        <Field>
          <Button type="submit" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </Button>
        </Field>
        <Field>
          <FieldDescription className="text-center">
            Already have an account? <Link href="/login">Login</Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
