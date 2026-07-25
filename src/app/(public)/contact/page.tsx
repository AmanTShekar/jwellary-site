import { ContactForm, ContactInfo } from "@/components/forms/contact-form";
import { EyebrowHeader } from "@/components/eyebrow-header";

export default function ContactPage() {
  return (
    <>
      <EyebrowHeader
        eyebrow="Get In Touch"
        title={<>Contact <span className="italic text-accent">Us</span></>}
        subtitle={
          <>
            Whether you&rsquo;re enquiring about a bespoke piece, booking a consultation,
            or simply need advice — our team is here to help.
          </>
        }
      />

      <section className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-10 lg:grid-cols-3">
            <div className="lg:col-span-2 border border-border/30 bg-surface/10 p-10">
              <ContactForm variant="page" />
            </div>
            <ContactInfo />
          </div>
        </div>
      </section>
    </>
  );
}