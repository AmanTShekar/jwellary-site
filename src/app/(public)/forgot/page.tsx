import type { Metadata } from "next";
import { ForgotForm } from "./form";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function ForgotPasswordPage() {
  return <ForgotForm />;
}