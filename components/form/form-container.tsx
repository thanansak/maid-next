"use client";

import { useState } from "react";
import { toast } from "sonner";

// ============================================================
// Types
// ============================================================

export type FieldErrors = Record<string, string>;

/**
 * Throw this in onSubmit to show field-level errors
 * without the global error banner or toast.
 */
export class ValidationError extends Error {
  constructor(public fieldErrors: FieldErrors) {
    super("Validation failed");
  }
}

interface FormContainerProps {
  onSubmit: (formData: FormData) => Promise<void>;
  onSuccess?: () => void;
  successMessage?: string;
  formRef?: React.Ref<HTMLFormElement>;
  children:
    | React.ReactNode
    | ((props: {
        isSubmitting: boolean;
        fieldErrors: FieldErrors;
      }) => React.ReactNode);
  className?: string;
}

// ============================================================
// Component
// ============================================================

export function FormContainer({
  onSubmit,
  onSuccess,
  successMessage,
  formRef,
  children,
  className = "space-y-4",
}: FormContainerProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});

    try {
      const formData = new FormData(e.currentTarget);
      await onSubmit(formData);
      if (successMessage) toast.success(successMessage);
      onSuccess?.();
    } catch (err: unknown) {
      // Client-side validation — show field errors only, no banner/toast
      if (err instanceof ValidationError) {
        setFieldErrors(err.fieldErrors);
        return;
      }

      const axiosError = err as {
        response?: {
          data?: {
            message?: string;
            errors?: Record<string, string[]>;
          };
        };
      };

      // Parse Laravel 422 field-level errors
      const serverErrors = axiosError.response?.data?.errors;
      if (serverErrors) {
        const parsed: FieldErrors = {};
        for (const [field, messages] of Object.entries(serverErrors)) {
          parsed[field] = messages[0]; // ใช้ error แรกของแต่ละ field
        }
        setFieldErrors(parsed);
      }

      const message = axiosError.response?.data?.message ?? "เกิดข้อผิดพลาด";
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} className={className}>
      {error && Object.keys(fieldErrors).length === 0 && (
        <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}
      {typeof children === "function"
        ? (
            children as (props: {
              isSubmitting: boolean;
              fieldErrors: FieldErrors;
            }) => React.ReactNode
          )({
            isSubmitting,
            fieldErrors,
          })
        : children}
    </form>
  );
}
