// Phase 1 auth seam: the static site has no accounts yet, so every call reports "coming soon".
// Phase 2 replaces this file with a real client (e.g. Supabase Auth) exposing the same shape.
// The original better-auth client is kept in Documentation/phase2/server-reference/.

const notAvailable = { message: "Accounts are coming soon. Please contact us instead." };

type AuthResult = { data: null; error: { message: string } };
const unavailable = async (..._args: unknown[]): Promise<AuthResult> => ({
  data: null,
  error: notAvailable,
});

export const authClient = {
  useSession: () => ({ data: null as unknown, isPending: false }),
  signIn: { email: unavailable, social: unavailable },
  signUp: { email: unavailable },
  signOut: async () => undefined,
};
