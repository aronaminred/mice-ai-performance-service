import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { PublicShell } from "@/components/layout/public-shell";
import { getCurrentUser } from "@/lib/auth/session";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/");
  }

  return (
    <PublicShell
      title="Firebase Login"
      description="Sign in with Firebase Authentication. Server-side session and role-based routing are enabled after login."
    >
      <div className="space-y-6">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface-strong)] p-5">
          <p className="text-sm leading-6 text-[var(--muted)]">
            This login screen now uses Firebase Auth instead of the previous mock role switch.
            The signed-in user role is resolved from the Firebase session and the `users`
            collection.
          </p>
        </div>
        <LoginForm />
      </div>
    </PublicShell>
  );
}
