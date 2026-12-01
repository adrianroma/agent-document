import { NextResponse } from "next/server";
import {
  createSessionToken,
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  verifyCredentials,
} from "@/lib/session";

export async function POST(request: Request) {
  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (
    typeof credentials !== "object" ||
    credentials === null ||
    !("username" in credentials) ||
    !("password" in credentials) ||
    typeof credentials.username !== "string" ||
    typeof credentials.password !== "string"
  ) {
    return NextResponse.json({ error: "Enter a username and password." }, { status: 400 });
  }

  let validCredentials: boolean;
  try {
    validCredentials = verifyCredentials(credentials.username, credentials.password);
  } catch (error) {
    console.error("Login credentials are not configured.", error);
    return NextResponse.json({ error: "Sign-in is not configured on this deployment." }, { status: 503 });
  }

  if (!validCredentials) {
    return NextResponse.json({ error: "The username or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  try {
    response.cookies.set(SESSION_COOKIE, createSessionToken(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
  } catch (error) {
    console.error("Could not create login session.", error);
    return NextResponse.json({ error: "Login is temporarily unavailable." }, { status: 500 });
  }

  return response;
}
