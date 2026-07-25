"use client";

import { useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Upload, Gem, ArrowRight, CheckCircle, Loader2, X, ImagePlus } from "lucide-react";

import { csrfHeaders } from "@/lib/csrf-client";
import { EyebrowHeader } from "@/components/eyebrow-header";

const MATERIALS = ["18K White Gold", "18K Yellow Gold", "18K Rose Gold", "Platinum", "Silver"];
const GEMSTONES = ["Diamond", "Sapphire", "Emerald", "Ruby", "Pearl", "Other"];
const MAX_IMAGES = 8;

interface UploadedImage {
  url: string;
  name: string;
}

interface CustomForm {
  title: string;
  description: string;
  budget: string;
  material: string;
  gemstone: string;
  deadline: string;
}

const INITIAL: CustomForm = {
  title: "",
  description: "",
  budget: "",
  material: "",
  gemstone: "",
  deadline: "",
};

export default function CustomOrderPage() {
  const router = useRouter();
  const [form, setForm] = useState<CustomForm>(INITIAL);
  const [contact, setContact] = useState({ name: "", email: "", phone: "" });
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const update = useCallback(
    <K extends keyof CustomForm>(key: K, value: CustomForm[K]) =>
      setForm((f) => ({ ...f, [key]: value })),
    []
  );

  const updateContact = useCallback(
    <K extends keyof typeof contact>(key: K, value: (typeof contact)[K]) =>
      setContact((c) => ({ ...c, [key]: value })),
    []
  );

  /* ── Multi-image upload ── */
  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (!list.length) return;

    if (images.length + list.length > MAX_IMAGES) {
      setUploadError(`Maximum ${MAX_IMAGES} images. You can add ${MAX_IMAGES - images.length} more.`);
      list.splice(MAX_IMAGES - images.length);
    }
    if (!list.length) return;

    setUploadError("");
    setUploading(true);

    try {
      const csrf = await csrfHeaders();
      const uploaded: UploadedImage[] = [];
      for (const file of list) {
        if (!file.type.startsWith("image/")) continue;
        const fd = new FormData();
        fd.append("file", file);
        try {
          const r = await fetch("/api/upload", {
            method: "POST",
            headers: csrf,
            body: fd,
          });
          const data = await r.json();
          if (!r.ok) throw new Error(data.message ?? "Upload failed");
          uploaded.push({ url: data.url, name: file.name });
        } catch {
          setUploadError(`Skipped "${file.name}" — upload failed.`);
        }
      }
      setImages((prev) => [...prev, ...uploaded].slice(0, MAX_IMAGES));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [images.length]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (uploading) return;
    void handleFiles(e.dataTransfer.files);
  }, [handleFiles, uploading]);

  const removeImage = (idx: number) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setUploadError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (form.description.length < 10) {
      setError("Please describe your piece in at least 10 characters.");
      return;
    }

    setSubmitting(true);

    try {
      const csrf = await csrfHeaders();
      const res = await fetch("/api/custom-orders", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...csrf },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          budget: form.budget ? Number(form.budget) : undefined,
          material: form.material || undefined,
          gemstone: form.gemstone || undefined,
          deadline: form.deadline || undefined,
          images: images.length ? images.map((i) => i.url) : undefined,
        }),
      });

      if (res.status === 401) {
        router.push("/login?next=/custom");
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message ?? "Submission failed");
      }

      setSuccess(true);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <section className="flex min-h-[60vh] items-center justify-center px-6 py-24">
        <div className="max-w-md w-full border border-border/30 bg-surface/10 p-12 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-accent/30 bg-accent/5">
            <CheckCircle size={28} className="text-accent" />
          </div>
          <p className="text-[10px] uppercase tracking-[0.4em] text-accent">Request Received</p>
          <h2 className="mt-3 text-3xl font-display font-light">Thank You</h2>
          <p className="mt-4 text-sm text-foreground/60 leading-relaxed">
            We&rsquo;ve received your custom order request for{" "}
            <span className="font-serif text-foreground">&ldquo;{form.title || "your piece"}&rdquo;</span>
            {images.length > 0 && <> along with {images.length} reference image{images.length > 1 ? "s" : ""}</>}.
            Our designers will respond within 48 hours with proposals and quotes.
          </p>
          <Link
            href="/collections"
            className="mt-10 inline-flex items-center gap-2 border border-accent px-8 py-3.5 text-xs uppercase tracking-[0.24em] text-accent hover:bg-accent hover:text-background transition-colors"
          >
            Browse Collections <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <EyebrowHeader
        eyebrow="Bespoke Creation"
        title={<>Custom <span className="italic text-accent">Order</span></>}
        subtitle="Describe your dream piece. Our designers will bring it to life with the finest materials and craftsmanship."
      />

      <section className="py-12 border-b border-border/30">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { step: "01", text: "Describe your vision — upload sketches or inspiration images." },
              { step: "02", text: "Receive design renderings and a detailed quotation within 3–5 days." },
              { step: "03", text: "Your piece is handcrafted and delivered in 4–8 weeks with full certification." },
            ].map((s) => (
              <div key={s.step} className="border border-border/30 bg-surface/10 p-8 text-center">
                <p className="text-4xl font-display text-accent/25">{s.step}</p>
                <p className="mt-4 text-sm text-foreground/55 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-display font-light text-center mb-3">Tell Us About Your Piece</h2>
          <p className="text-center text-sm text-muted mb-12">Fields marked with * are required.</p>

          {error && (
            <div className="mb-8 border border-red-500/30 bg-red-500/5 px-5 py-3.5 text-sm text-red-400">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">
                <Gem size={12} className="inline mr-1.5" /> Piece Title *
              </label>
              <input
                required
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="e.g. Sapphire Engagement Ring"
                className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Description *</label>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Describe your ideal piece — style, inspiration, occasion, any specific details…"
                className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors resize-none"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Preferred Material</label>
                <select
                  value={form.material}
                  onChange={(e) => update("material", e.target.value)}
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none focus:border-accent appearance-none cursor-pointer [color-scheme:dark]"
                >
                  <option value="">Select…</option>
                  {MATERIALS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Gemstone</label>
                <select
                  value={form.gemstone}
                  onChange={(e) => update("gemstone", e.target.value)}
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none focus:border-accent appearance-none cursor-pointer [color-scheme:dark]"
                >
                  <option value="">Select…</option>
                  {GEMSTONES.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Budget (INR)</label>
                <input
                  type="number"
                  min="0"
                  value={form.budget}
                  onChange={(e) => update("budget", e.target.value)}
                  placeholder="5,00,000"
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">Ideal Completion</label>
                <input
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.deadline}
                  onChange={(e) => update("deadline", e.target.value)}
                  className="w-full border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none focus:border-accent transition-colors [color-scheme:dark]"
                />
              </div>
            </div>

            {/* ───── Multi-image upload ───── */}
            <div>
              <label className="block text-[10px] uppercase tracking-[0.28em] text-muted mb-2">
                <Upload size={12} className="inline mr-1.5" /> Inspiration Images
                <span className="ml-2 text-foreground/30 normal-case tracking-normal">({images.length}/{MAX_IMAGES})</span>
              </label>

              {uploadError && (
                <p className="mb-3 text-xs text-rose-400">{uploadError}</p>
              )}

              {/* Dropzone */}
              {images.length < MAX_IMAGES && (
                <div
                  onDrop={onDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                  className="group border border-dashed border-border/60 bg-surface/5 p-10 text-center transition-colors hover:border-accent/50 hover:bg-surface/15 cursor-pointer"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    multiple
                    className="hidden"
                    onChange={(e) => { if (e.target.files) handleFiles(e.target.files); }}
                  />
                  <div className="flex flex-col items-center gap-2">
                    {uploading ? (
                      <Loader2 size={22} className="text-accent animate-spin" />
                    ) : (
                      <ImagePlus size={22} className="text-muted group-hover:text-accent transition-colors" />
                    )}
                    <p className="text-[11px] uppercase tracking-[0.28em] text-muted group-hover:text-accent transition-colors">
                      {uploading ? "Uploading…" : "Click or drag to add images"}
                    </p>
                    <p className="text-[10px] text-muted/70">PNG · JPG · WEBP up to 10MB each</p>
                  </div>
                </div>
              )}

              {/* Previews */}
              {images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {images.map((img, idx) => (
                    <div key={img.url} className="group relative aspect-square overflow-hidden border border-border/40 bg-surface/20">
                      <img
                        src={img.url}
                        alt={img.name}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center bg-background/80 backdrop-blur text-foreground/70 hover:text-rose-400 hover:bg-rose-500/20 transition-colors"
                        aria-label={`Remove image ${idx + 1}`}
                      >
                        <X size={12} />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/90 to-transparent px-2 py-1.5">
                        <p className="text-[8px] uppercase tracking-[0.18em] text-foreground/60 truncate">{img.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-border/30 pt-6">
              <p className="text-[10px] uppercase tracking-[0.28em] text-muted mb-5">Your Contact Details</p>
              <div className="grid sm:grid-cols-3 gap-4">
                <input
                  required
                  placeholder="Full Name *"
                  value={contact.name}
                  onChange={(e) => updateContact("name", e.target.value)}
                  className="border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                />
                <input
                  required
                  type="email"
                  placeholder="Email *"
                  value={contact.email}
                  onChange={(e) => updateContact("email", e.target.value)}
                  className="border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                />
                <input
                  type="tel"
                  placeholder="Phone"
                  value={contact.phone}
                  onChange={(e) => updateContact("phone", e.target.value)}
                  className="border border-border/60 bg-background px-4 py-3.5 text-sm text-foreground outline-none placeholder:text-muted/60 focus:border-accent transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || uploading}
              className="group flex w-full items-center justify-center gap-2 border border-accent bg-accent px-8 py-4 text-xs uppercase tracking-[0.24em] text-background transition-all hover:bg-transparent hover:text-accent hover:shadow-[0_0_30px_rgba(201,169,97,0.12)] disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 size={14} className="animate-spin" />
              ) : (
                <>
                  Submit Custom Order
                  <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
            <p className="text-center text-[10px] uppercase tracking-[0.2em] text-muted">
              We&rsquo;ll respond within 48 hours with a design proposal.
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
