export const isInvalidGrant = (error: unknown): boolean => {
  const response = (error as { response?: { data?: { error?: string } } })
    .response;

  return response?.data?.error === "invalid_grant";
};
