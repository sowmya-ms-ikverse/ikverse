// Skeleton hook for future auth state handling; currently returns empty defaults.
export function useAuth() {
  return {
    user: null,
    token: null,
    loading: false,
  };
}

