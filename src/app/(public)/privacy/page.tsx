import type { Metadata } from "next";
import { EyebrowHeader } from "@/components/eyebrow-header";

export const metadata: Metadata = {
  title: "Privacy Policy — LEVOR",
  description: "LEVOR privacy policy and data protection information.",
};

export default function PrivacyPage() {
  return (
    <>
      <EyebrowHeader
        eyebrow="Legal"
        title={<>Privacy <span className="italic text-accent">Policy</span></>}
        meta="Last updated · July 2026"
      />

      <section className="mx-auto max-w-3xl px-6 py-20 lg:py-28">
        <div className="space-y-12 text-sm text-foreground/65 leading-relaxed">
          <article>
            <h2 className="text-xl font-serif text-foreground">1. Information We Collect</h2>
            <div className="mt-4 space-y-3">
              <p>
                We collect personal information you provide when creating an account, placing an order,
                booking a consultation, or contacting us. This includes your name, email address, phone
                number, and billing/shipping details.
              </p>
              <p>
                We also automatically collect certain technical data such as IP address, browser type,
                and usage patterns to improve our services.
              </p>
            </div>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">2. How We Use Your Data</h2>
            <p className="mt-4">Your data is used to:</p>
            <ul className="mt-3 space-y-2 pl-5">
              <li className="list-disc">Process orders, bookings, and custom requests</li>
              <li className="list-disc">Communicate about your account and transactions</li>
              <li className="list-disc">Improve our website and customer experience</li>
              <li className="list-disc">Comply with legal obligations</li>
            </ul>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">3. Data Protection</h2>
            <p className="mt-4">
              We implement industry-standard security measures including encryption (bcrypt for
              passwords, HTTPS for all communications), access controls, and regular security audits.
              Your data is stored securely and never shared with third parties for marketing purposes.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">4. Your Rights</h2>
            <p className="mt-4">
              You have the right to access, correct, or delete your personal data at any time.
              You can update your information from your account dashboard or contact us directly.
              We retain your data only as long as necessary to provide our services and comply with
              legal requirements.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">5. Cookies</h2>
            <p className="mt-4">
              We use essential cookies for authentication and security purposes. No third-party
              tracking cookies are used. You can control cookie settings through your browser
              preferences.
            </p>
          </article>

          <article>
            <h2 className="text-xl font-serif text-foreground">6. Contact</h2>
            <p className="mt-4">
              For privacy-related inquiries, please contact us at{" "}
              <span className="text-accent">privacy@levor.com</span>.
            </p>
          </article>
        </div>
      </section>
    </>
  );
}
