import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getOptionalUser } from "@/lib/session";
import AuthForm from "../auth-form";

export const metadata: Metadata = { title: "Sign in · HYL" };

export default async function SignInPage() {
  if (await getOptionalUser()) redirect("/shelf");
  return (
    <Suspense>
      <AuthForm mode="sign-in" />
    </Suspense>
  );
}
