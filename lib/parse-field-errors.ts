/**
 * Parse Laravel validation errors from an Axios error response.
 *
 * Extracts field-level errors from the standard Laravel 422 response
 * format and returns a flat map of { fieldName: firstErrorMessage }.
 */
export function parseFieldErrors(
  err: unknown,
): Partial<Record<string, string>> {
  const axiosErr = err as {
    response?: { data?: { errors?: Record<string, string[]> } };
  };

  if (!axiosErr.response?.data?.errors) return {};

  const fieldErrors: Partial<Record<string, string>> = {};
  Object.entries(axiosErr.response.data.errors).forEach(([key, msgs]) => {
    fieldErrors[key] = (msgs as string[])[0];
  });

  return fieldErrors;
}
