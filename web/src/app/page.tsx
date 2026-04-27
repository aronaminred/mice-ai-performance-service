import { redirect } from "next/navigation";

import { getRoleHomePath } from "@/lib/auth/roles";
import { getCurrentUser } from "@/lib/auth/session";

export default async function Home() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  redirect(getRoleHomePath(user.role));
}
