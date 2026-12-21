"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { AuthFormLayout } from "@/components/auth/auth-form-layout";
import { useAuth } from "@/hooks/useAuth";
import appConfig from "@/config/app";
import type { LoginCredentials } from "@/types/auth";

export function LoginForm() {
  const { login, error } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentials, setCredentials] = useState<LoginCredentials>({
    login: "",
    password: "",
  });

  const { auth } = appConfig;
  const activeSocialLogins = auth.socialLogin.filter((s) => s.url !== null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await login(credentials);
    } catch {
      // Error is handled by useAuth hook
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthFormLayout
      title="Login to your account"
      subtitle="Enter your email or username to login"
      error={error?.message}
      onSubmit={handleSubmit}
      footerLink={
        auth.registerUrl
          ? { href: auth.registerUrl, label: "Don't have an account? Sign up" }
          : undefined
      }
    >
      <Field>
        <FieldLabel htmlFor="login">Email or Username</FieldLabel>
        <Input
          id="login"
          type="text"
          placeholder="admin or admin@example.com"
          required
          value={credentials.login}
          onChange={(e) =>
            setCredentials({ ...credentials, login: e.target.value })
          }
        />
      </Field>
      <Field>
        <div className="flex items-center">
          <FieldLabel htmlFor="password">Password</FieldLabel>
          {auth.forgotPasswordUrl && (
            <a
              href={auth.forgotPasswordUrl}
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          )}
        </div>
        <Input
          id="password"
          type="password"
          required
          value={credentials.password}
          onChange={(e) =>
            setCredentials({ ...credentials, password: e.target.value })
          }
        />
      </Field>
      {auth.rememberMe && (
        <div className="flex items-center gap-2">
          <Checkbox
            id="remember"
            checked={credentials.remember ?? false}
            onCheckedChange={(checked) =>
              setCredentials({ ...credentials, remember: checked === true })
            }
          />
          <label htmlFor="remember" className="text-sm cursor-pointer">
            Remember me
          </label>
        </div>
      )}
      <Field>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </Field>

      {activeSocialLogins.length > 0 && (
        <>
          <FieldSeparator>Or continue with</FieldSeparator>
          {activeSocialLogins.map((social) => (
            <Field key={social.name}>
              <Button variant="outline" type="button" asChild>
                <a href={social.url!}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={social.icon} alt={social.name} className="size-5" />
                  Login with {social.name}
                </a>
              </Button>
            </Field>
          ))}
        </>
      )}

      {auth.registerUrl && (
        <FieldDescription className="text-center">
          Don&apos;t have an account?{" "}
          <a href={auth.registerUrl} className="underline underline-offset-4">
            Sign up
          </a>
        </FieldDescription>
      )}
    </AuthFormLayout>
  );
}
