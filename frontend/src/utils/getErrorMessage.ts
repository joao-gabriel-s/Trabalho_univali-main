interface ApiError {
  message?: string;
  errors?: Record<string, string[] | undefined>;
}

export function getErrorMessage(error: any, fallback: string) {
  const data = error?.response?.data as ApiError | undefined;
  if (!data) {
    return fallback;
  }
  if (data.message) {
    return data.message;
  }
  if (data.errors) {
    const messages = Object.values(data.errors).flat().filter(Boolean);
    if (messages.length > 0) {
      return messages[0] as string;
    }
  }
  return fallback;
}
