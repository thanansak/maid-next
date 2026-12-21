"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AuthFormLayout } from "@/components/auth/auth-form-layout";
import { FormOtpInput } from "@/components/form/form-otp-input";
import api from "@/lib/axios";

// ============================================================
// Types
// ============================================================

type Step = "email" | "otp" | "reset";

// ============================================================
// Component
// ============================================================

export function ForgotPasswordForm() {
  const router = useRouter();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [resetToken, setResetToken] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // ── Handlers ──

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await api.get("/sanctum/csrf-cookie");
      await api.post("/api/forgot-password", { email });
      setSuccess("ส่ง OTP ไปที่อีเมลเรียบร้อยแล้ว");
      setCooldown(60);
      setStep("otp");
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: {
          data?: { message?: string; cooldown?: number };
          status?: number;
        };
      };
      if (axiosErr.response?.status === 429) {
        setCooldown(axiosErr.response.data?.cooldown ?? 60);
      }
      setError(axiosErr.response?.data?.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      setError("กรุณากรอก OTP ให้ครบ 6 หลัก");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data } = await api.post("/api/verify-otp", {
        email,
        otp: otpString,
      });
      setResetToken(data.reset_token);
      setSuccess("ยืนยัน OTP สำเร็จ");
      setStep("reset");
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message ?? "OTP ไม่ถูกต้อง");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await api.post("/api/reset-password", {
        email,
        reset_token: resetToken,
        password,
        password_confirmation: passwordConfirmation,
      });
      setSuccess("เปลี่ยนรหัสผ่านสำเร็จ! กำลังไปหน้า Login...");
      setTimeout(() => router.push("/login"), 2000);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(axiosErr.response?.data?.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (cooldown > 0) return;
    setIsSubmitting(true);
    setError(null);

    try {
      await api.post("/api/forgot-password", { email });
      setSuccess("ส่ง OTP ใหม่เรียบร้อย");
      setCooldown(60);
      setOtp(["", "", "", "", "", ""]);
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; cooldown?: number } };
      };
      if (axiosErr.response?.data?.cooldown) {
        setCooldown(axiosErr.response.data.cooldown);
      }
      setError(axiosErr.response?.data?.message ?? "เกิดข้อผิดพลาด");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Step configs ──

  const stepConfig = {
    email: {
      title: "ลืมรหัสผ่าน",
      subtitle: "กรอกอีเมลเพื่อรับรหัส OTP",
      onSubmit: handleSendOtp,
    },
    otp: {
      title: "กรอกรหัส OTP",
      subtitle: `ส่ง OTP ไปที่ ${email}`,
      onSubmit: handleVerifyOtp,
    },
    reset: {
      title: "ตั้งรหัสผ่านใหม่",
      subtitle: "กรอกรหัสผ่านใหม่ของคุณ",
      onSubmit: handleResetPassword,
    },
  };

  const current = stepConfig[step];

  // ── Render ──

  return (
    <AuthFormLayout
      title={current.title}
      subtitle={current.subtitle}
      error={error}
      success={success}
      footerLink={{ href: "/login", label: "กลับไปหน้า Login" }}
      onSubmit={current.onSubmit}
    >
      {/* Step 1: Email */}
      {step === "email" && (
        <>
          <Field>
            <FieldLabel htmlFor="email">อีเมล</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Field>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังส่ง..." : "ส่งรหัส OTP"}
            </Button>
          </Field>
        </>
      )}

      {/* Step 2: OTP */}
      {step === "otp" && (
        <>
          <FormOtpInput label="รหัส OTP 6 หลัก" value={otp} onChange={setOtp} />
          <Field>
            <Button
              type="submit"
              disabled={isSubmitting || otp.join("").length !== 6}
            >
              {isSubmitting ? "กำลังตรวจสอบ..." : "ยืนยัน OTP"}
            </Button>
          </Field>
          <div className="text-center text-sm text-muted-foreground">
            ไม่ได้รับ OTP?{" "}
            <button
              type="button"
              className={cn(
                "underline underline-offset-4",
                cooldown > 0
                  ? "text-muted-foreground cursor-not-allowed"
                  : "hover:text-primary cursor-pointer",
              )}
              disabled={cooldown > 0}
              onClick={handleResendOtp}
            >
              {cooldown > 0 ? `ส่งอีกครั้ง (${cooldown}s)` : "ส่งอีกครั้ง"}
            </button>
          </div>
        </>
      )}

      {/* Step 3: New Password */}
      {step === "reset" && (
        <>
          <Field>
            <FieldLabel htmlFor="new-password">รหัสผ่านใหม่</FieldLabel>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="confirm-password">
              ยืนยันรหัสผ่านใหม่
            </FieldLabel>
            <Input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
            />
          </Field>
          <Field>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "กำลังเปลี่ยน..." : "เปลี่ยนรหัสผ่าน"}
            </Button>
          </Field>
        </>
      )}
    </AuthFormLayout>
  );
}
