import { NextResponse } from "next/server";
import { getSessionUser } from "./auth";

export async function requireAdminUser() {
  const user = await getSessionUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required." }, { status: 401 }),
      user: null,
    };
  }
  if (user.role !== "ADMIN") {
    return {
      error: NextResponse.json({ error: "Admin access required." }, { status: 403 }),
      user: null,
    };
  }
  return { error: null, user };
}
