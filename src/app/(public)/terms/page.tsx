import type { Metadata } from "next";
import { EyebrowHeader } from "@/components/eyebrow-header";

export const metadata: Metadata = {
  title: "Terms of Service — LEVOR",
  description: "LEVOR terms and conditions for using our website and services.",
};

export default function TermsPage() {
  return (
    <>
      <EyebrowHeader
        eyebrow="Legal"
        title={<>Terms of <span className="italic text-accent">Service</span></>}
        meta="Last updated · July 2026"
      />

      <section className="mx-auto max-w-3xl px-6 py-20 lg:py-28">
        <div className="space-y-12 text-sm text-foreground/65 leading-relaxed">
          <article>
            <h2 className="text-xl font-serif text-foreground">1. Acceptance of Terms</h2>
            <p className="mt-4">
              By accessing or using the LEVOR website, you agree to be bound by these Terms of
              Service. If you do not agree with any part of these terms, you may not use our services.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">2. Account Registration</h2>
            <p className="mt-4">
              You are responsible for maintaining the confidentiality of your login credentials and
              for all activities under your account. You must provide accurate information and notify
              us immediately of any unauthorized use.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">3. Orders & Payments</h2>
            <p className="mt-4">
              All prices are listed in INR and are subject to change without notice. We reserve the
              right to refuse or cancel any order. Payment must be received in full before order
              processing begins.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">4. Custom Orders</h2>
            <p className="mt-4">
              Custom jewellery orders are subject to individual agreements. Timelines, materials,
              and pricing are confirmed before production begins. Cancellation policies apply
              per the custom order agreement.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">5. Intellectual Property</h2>
            <p className="mt-4">
              All content on this website — including designs, text, images, and logos — is the
              property of LEVOR and is protected by applicable intellectual property laws.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">6. Limitation of Liability</h2>
            <p className="mt-4">
              LEVOR shall not be liable for any indirect, incidental, or consequential damages
              arising from your use of our website or services. Our total liability is limited to
              the amount paid for the specific product or service in question.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">7. Changes to Terms</h2>
            <p className="mt-4">
              We reserve the right to modify these terms at any time. Changes take effect immediately
              upon posting. Continued use of our services after changes constitutes acceptance of the
              new terms.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">8. Contact</h2>
            <p className="mt-4">
              For questions about these terms, please contact us at{" "}
              <span className="text-accent">legal@levor.com</span>.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
