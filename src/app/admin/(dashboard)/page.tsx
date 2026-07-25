"use client";

import { useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard, Package, Calendar, Gem, RefreshCw, Plus,
  TrendingUp, DollarSign, ShoppingBag, ExternalLink, Bell, Mail,
  Home, ArrowRight, Upload,
} from "lucide-react";
import { cn, formatDate, formatPrice, maskEmail } from "@/lib/utils";

import Toast from "./_components/Toast";
import { Modal, ConfirmDialog } from "./_components/Modal";
import Skeleton from "./_components/Skeleton";
import StatCard from "./_components/StatCard";
import Field from "./_components/Field";
import AdminInput from "./_components/Input";
import Textarea from "./_components/Textarea";
import Select from "./_components/Select";
import { STATUS_MAP, ORDER_STATUSES, BOOKING_STATUSES, CUSTOM_STATUSES } from "./_components/StatusDropdown";
import ProductsGrid from "./_components/ProductsGrid";
import CollectionsGrid from "./_components/CollectionsGrid";
import MessagesList from "./_components/MessagesList";
import DataTable from "./_components/DataTable";

import useAdminData from "./_hooks/useAdminData";
import useAdminMutations from "./_hooks/useAdminMutations";

/* ─── Navigation ─── */
const NAV = [
  { id: "analytics", label: "Dashboard", icon: Home },
  { id: "orders", label: "Orders", icon: ShoppingBag, endpoint: "/api/admin/orders" },
  { id: "bookings", label: "Bookings", icon: Calendar, endpoint: "/api/admin/bookings" },
  { id: "custom", label: "Custom Orders", icon: Gem, endpoint: "/api/admin/custom-orders" },
  { id: "products", label: "Products", icon: Package },
  { id: "collections", label: "Collections", icon: LayoutDashboard },
  { id: "messages", label: "Messages", icon: Mail },
];

/* ─── Main Page ─── */
export default function AdminDashboardPage() {
  const [tab, setTab] = useState("analytics");
  const [mobileNav, setMobileNav] = useState(false);

  const {
    loading, toast, setToast,
    analytics, listData, collections, products, messages,
    setCollections, setProducts, setMessages,
    refresh,
  } = useAdminData(tab);

  const current = NAV.find((n) => n.id === tab);
  const endpoint = current && "endpoint" in current ? current.endpoint! : "";

  const {
    updating,
    showCollectionModal, setShowCollectionModal,
    showProductModal, setShowProductModal,
    showTrackingModal, setShowTrackingModal,
    showMessageModal, setShowMessageModal,
    showConfirm, setShowConfirm,
    editingCollection, editingProduct,
    formData, setFormData, formErrors,
    saving, trackingData, setTrackingData,
    handleStatusUpdate, handleSaveTracking,
    openCollectionForm, handleSaveCollection, handleDeleteCollection,
    openProductForm, handleSaveProduct, handleDeleteProduct,
    handleMarkRead, handleDeleteMessage,
  } = useAdminMutations(refresh, setToast, endpoint, setMessages);

  const statuses = tab === "orders" ? ORDER_STATUSES : tab === "bookings" ? BOOKING_STATUSES : CUSTOM_STATUSES;
  const confirm = showConfirm;

  return (
    <div className="min-h-screen bg-background text-foreground/80">
      {/* ─── Mobile Header ─── */}
      <div className="sticky top-0 z-40 flex h-12 items-center justify-between border-b border-border/40 bg-background/90 backdrop-blur-xl px-4 lg:hidden">
        <button onClick={() => setMobileNav(!mobileNav)} className="text-foreground/60 hover:text-accent transition-colors" aria-label="Toggle navigation">
          <LayoutDashboard size={17} />
        </button>
        <p className="text-[11px] font-serif tracking-[0.3em] uppercase text-foreground/60">L E V O R · Admin</p>
        <button onClick={refresh} className="text-foreground/40 hover:text-accent transition-colors" title="Refresh">
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
        </button>
      </div>

      <div className="flex">
        {/* ─── Sidebar ─── */}
        <aside className={cn(
          "fixed inset-y-0 left-0 z-30 w-60 border-r border-border/40 bg-background-2 flex flex-col transition-transform lg:sticky lg:translate-x-0",
          mobileNav ? "translate-x-0" : "-translate-x-full",
        )}>
          <div className="px-6 py-6 border-b border-border/40">
            <p className="text-base font-serif tracking-[0.3em] text-foreground">LEVOR</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.3em] text-accent/70">Atelier Console</p>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 space-y-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => { setTab(n.id); setMobileNav(false); }}
                className={cn(
                  "flex w-full items-center gap-3 px-3 py-2.5 text-xs transition-colors text-left border",
                  tab === n.id
                    ? "border-accent/40 bg-accent/10 text-accent"
                    : "border-transparent text-foreground/50 hover:text-foreground hover:bg-surface/40"
                )}
              >
                <n.icon size={15} className={tab === n.id ? "text-accent" : "text-foreground/40"} />
                {n.label}
              </button>
            ))}
          </nav>
          <div className="border-t border-border/40 p-3">
            <Link href="/" className="flex items-center gap-2 px-3 py-2 text-[10px] uppercase tracking-[0.28em] text-foreground/40 hover:text-accent border border-transparent hover:border-accent/30 transition-colors">
              <ExternalLink size={11} /> Exit to Store
            </Link>
          </div>
        </aside>

        {/* Overlay */}
        {mobileNav && <div className="fixed inset-0 z-20 bg-background/70 lg:hidden" onClick={() => setMobileNav(false)} />}

        {/* ─── Main ─── */}
        <main className="flex-1 min-h-[calc(100vh-48px)] lg:min-h-screen">
          {/* Top bar */}
          <div className="hidden lg:flex h-14 items-center justify-between border-b border-border/40 px-6 bg-background/80 backdrop-blur-xl">
            <div className="flex items-center gap-1">
              {NAV.map((n) => (
                <button
                  key={n.id}
                  onClick={() => setTab(n.id)}
                  className={cn(
                    "px-3 py-1.5 text-[11px] transition-colors tracking-[0.18em] uppercase",
                    tab === n.id ? "text-accent border-b border-accent" : "text-foreground/40 hover:text-foreground/80 border-b border-transparent"
                  )}
                >
                  {n.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <a
                href="http://localhost:3333"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.22em] text-foreground/50 hover:text-accent border border-border/50 hover:border-accent/40 transition-colors"
              >
                <ExternalLink size={11} /> CMS
              </a>
              <button
                onClick={refresh}
                className="p-1.5 text-foreground/40 hover:text-accent transition-colors border border-border/50 hover:border-accent/40"
                title="Refresh"
              >
                <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
              </button>
            </div>
          </div>

          {/* Page header */}
          <div className="px-6 pt-8 pb-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.4em] text-accent/70">LEVOR Console</p>
                <h1 className="mt-1.5 text-2xl md:text-3xl font-display font-light text-foreground">{current?.label ?? "Dashboard"}</h1>
                <p className="text-xs text-foreground/40 mt-1">
                  {tab === "analytics" ? "Overview of your store" : `Manage ${current?.label.toLowerCase()}`}
                </p>
              </div>
              {(tab === "products" || tab === "collections") && (
                <button
                  onClick={() => tab === "products" ? openProductForm() : openCollectionForm()}
                  className="flex items-center gap-2 border border-accent px-4 py-2 text-[10px] uppercase tracking-[0.24em] text-accent hover:bg-accent hover:text-background transition-colors"
                >
                  <Plus size={12} /> {tab === "products" ? "New Product" : "New Collection"}
                </button>
              )}
            </div>
          </div>

          <div className="px-6 pb-10">
            {loading ? (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-24" />)}
                </div>
                <Skeleton className="h-64" />
              </div>
            ) : (
              <>
                {/* ═══ ANALYTICS ═══ */}
                {tab === "analytics" && analytics && (
                  <div className="space-y-6">
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                      <StatCard icon={DollarSign} label="Revenue (MTD)" value={formatPrice(analytics.monthRevenue)} sub={`${analytics.monthOrders} orders this month`} />
                      <StatCard icon={TrendingUp} label="Total Revenue" value={formatPrice(analytics.totalRevenue)} sub={`${analytics.totalOrders} total orders`} />
                      <StatCard icon={ShoppingBag} label="Orders" value={analytics.totalOrders} sub={`${analytics.monthOrders} this month`} />
                      <StatCard icon={Calendar} label="Bookings" value={analytics.totalBookings} sub={`${analytics.totalCustomOrders} custom`} />
                      <StatCard icon={Bell} label="Unread Messages" value={analytics.unreadMessages} />
                      <StatCard icon={Package} label="Products" value={analytics.totalProducts} />
                    </div>

                    <div className="grid gap-6 lg:grid-cols-2">
                      <div className="border border-border/40 bg-surface/15">
                        <div className="px-5 py-3.5 border-b border-border/40">
                          <p className="text-[10px] uppercase tracking-[0.28em] text-accent/70">Orders by Status</p>
                        </div>
                        <div className="p-4 space-y-1.5">
                          {Object.keys(analytics.ordersByStatus).length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted">No data</p>
                          ) : (
                            Object.entries(analytics.ordersByStatus).map(([s, c]) => (
                              <div key={s} className="flex items-center justify-between px-3 py-2.5 bg-surface/30 hover:bg-surface/50 transition-colors">
                                <div className="flex items-center gap-2.5">
                                  <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_MAP[s]?.dot ?? "bg-muted")} />
                                  <span className="text-xs text-foreground/60 uppercase tracking-[0.18em]">{STATUS_MAP[s]?.label ?? s}</span>
                                </div>
                                <span className="text-sm font-mono text-foreground/80">{c}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                      <div className="border border-border/40 bg-surface/15">
                        <div className="px-5 py-3.5 border-b border-border/40">
                          <p className="text-[10px] uppercase tracking-[0.28em] text-accent/70">Bookings by Status</p>
                        </div>
                        <div className="p-4 space-y-1.5">
                          {Object.keys(analytics.bookingsByStatus).length === 0 ? (
                            <p className="py-4 text-center text-xs text-muted">No data</p>
                          ) : (
                            Object.entries(analytics.bookingsByStatus).map(([s, c]) => (
                              <div key={s} className="flex items-center justify-between px-3 py-2.5 bg-surface/30 hover:bg-surface/50 transition-colors">
                                <div className="flex items-center gap-2.5">
                                  <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_MAP[s]?.dot ?? "bg-muted")} />
                                  <span className="text-xs text-foreground/60 uppercase tracking-[0.18em]">{STATUS_MAP[s]?.label ?? s}</span>
                                </div>
                                <span className="text-sm font-mono text-foreground/80">{c}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="border border-border/40 bg-surface/15">
                      <div className="px-5 py-3.5 border-b border-border/40 flex items-center justify-between">
                        <p className="text-[10px] uppercase tracking-[0.28em] text-accent/70">Recent Orders</p>
                        <button onClick={() => setTab("orders")} className="text-[10px] uppercase tracking-[0.22em] text-foreground/40 hover:text-accent transition-colors flex items-center gap-1">
                          View all <ArrowRight size={10} />
                        </button>
                      </div>
                      {analytics.recentOrders.length === 0 ? (
                        <p className="py-10 text-center text-xs text-muted">No orders yet</p>
                      ) : (
                        <div className="divide-y divide-border/30">
                          {analytics.recentOrders.map((o) => (
                              <div key={o.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-surface/30 transition-colors">
                                <div className="flex items-center gap-3">
                                  <div className="flex h-8 w-8 items-center justify-center border border-border/60 bg-surface/40 text-[11px] font-serif text-foreground/70">
                                    {(o.user.name ?? "G").charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="text-sm text-foreground/80">{o.user.name ?? "Guest"}</p>
                                    <p className="text-[10px] text-muted font-mono">#{o.id.slice(0, 8).toUpperCase()}</p>
                                  </div>
                                </div>
                                <div className="text-right flex items-center gap-3">
                                  <p className="text-sm font-serif text-foreground">{formatPrice(o.total)}</p>
                                  <div className="flex items-center gap-1.5">
                                    <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_MAP[o.status]?.dot ?? "bg-muted")} />
                                    <span className="text-[10px] uppercase tracking-[0.18em] text-foreground/50">{STATUS_MAP[o.status]?.label ?? o.status}</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ═══ ORDERS / BOOKINGS / CUSTOM ═══ */}
                {["orders", "bookings", "custom"].includes(tab) && (
                  <DataTable
                    data={listData}
                    tab={tab}
                    statuses={statuses}
                    updating={updating}
                    onStatusChange={(id, status) => handleStatusUpdate(id, status, endpoint)}
                    onTracking={(id) => { setShowTrackingModal(id); setTrackingData({ trackingNumber: "", carrier: "" }); }}
                  />
                )}

                {/* ═══ PRODUCTS ═══ */}
                {tab === "products" && (
                  <ProductsGrid
                    products={products}
                    onEdit={openProductForm}
                    onDelete={handleDeleteProduct}
                    onAdd={() => openProductForm()}
                  />
                )}

                {/* ═══ COLLECTIONS ═══ */}
                {tab === "collections" && (
                  <CollectionsGrid
                    collections={collections}
                    onEdit={openCollectionForm}
                    onDelete={handleDeleteCollection}
                    onAdd={() => openCollectionForm()}
                  />
                )}

                {/* ═══ MESSAGES ═══ */}
                {tab === "messages" && (
                  <MessagesList
                    messages={messages}
                    onView={(m) => { setShowMessageModal(m); if (!m.read) handleMarkRead(m.id); }}
                    onDelete={handleDeleteMessage}
                  />
                )}
              </>
            )}
          </div>
        </main>
      </div>

      {/* ─── Toast ─── */}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* ─── Confirm Dialog ─── */}
      {confirm && (
        <ConfirmDialog
          open
          title={confirm.title}
          message={confirm.message}
          onConfirm={() => { confirm.action(); setShowConfirm(null); }}
          onCancel={() => setShowConfirm(null)}
        />
      )}

      {/* ─── Collection Modal ─── */}
      <Modal open={showCollectionModal} onClose={() => setShowCollectionModal(false)} title={editingCollection ? "Edit Collection" : "New Collection"}>
        <Field label="Name" error={formErrors.name}><AdminInput value={formData.name ?? ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Signature" autoFocus /></Field>
        <Field label="Slug" error={formErrors.slug}><AdminInput value={formData.slug ?? ""} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="e.g. signature" /></Field>
        <Field label="Description"><Textarea value={formData.description ?? ""} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Short description..." /></Field>
        <Field label="Image"><div className="flex gap-2"><AdminInput value={formData.image ?? ""} onChange={(e) => setFormData({ ...formData, image: e.target.value })} placeholder="https://..." className="flex-1" /><label className="shrink-0 flex cursor-pointer items-center gap-2 border border-white/10 px-3 py-2.5 text-[10px] uppercase tracking-wider text-white/50 hover:bg-white/5 transition-colors"><Upload size={13} /> Upload<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const fd = new FormData(); fd.append("file", file); try { const r = await fetch("/api/upload", { method: "POST", body: fd }); const d = await r.json(); if (r.ok) setFormData({ ...formData, image: d.url }); } catch { /* */ } }} /></label></div></Field>
        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/5">
          <button onClick={() => setShowCollectionModal(false)} className="px-4 py-2 text-xs uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors">Cancel</button>
          <button onClick={handleSaveCollection} disabled={saving} className="px-5 py-2 text-xs uppercase tracking-wider bg-white/10 text-white/70 hover:bg-white/15 transition-colors disabled:opacity-40">
            {saving ? "Saving..." : editingCollection ? "Update" : "Create"}
          </button>
        </div>
      </Modal>

      {/* ─── Product Modal ─── */}
      <Modal open={showProductModal} onClose={() => setShowProductModal(false)} title={editingProduct ? "Edit Product" : "New Product"}>
        <Field label="Name" error={formErrors.name}><AdminInput value={formData.name ?? ""} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="e.g. Aurelia Diamond Ring" autoFocus /></Field>
        <Field label="Slug" error={formErrors.slug}><AdminInput value={formData.slug ?? ""} onChange={(e) => setFormData({ ...formData, slug: e.target.value })} placeholder="e.g. aurelia-diamond-ring" /></Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price (INR)" error={formErrors.price}><AdminInput type="number" value={formData.price ?? ""} onChange={(e) => setFormData({ ...formData, price: e.target.value })} placeholder="4200" /></Field>
          <Field label="Collection">
            <Select options={collections.map((c) => ({ value: c.id, label: c.name }))} value={formData.collectionId ?? ""} onChange={(v) => setFormData({ ...formData, collectionId: v })} placeholder="None" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Material"><AdminInput value={formData.material ?? ""} onChange={(e) => setFormData({ ...formData, material: e.target.value })} placeholder="18K White Gold" /></Field>
          <Field label="Weight"><AdminInput value={formData.weight ?? ""} onChange={(e) => setFormData({ ...formData, weight: e.target.value })} placeholder="3.5g" /></Field>
        </div>
        <Field label="Description"><Textarea value={formData.description ?? ""} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Product description..." /></Field>
        <Field label="Images">
          <div className="space-y-2">
            {(JSON.parse(formData.images ?? "[]") as string[]).map((url, i) => (
              <div key={i} className="flex gap-2">
                <AdminInput value={url} onChange={(e) => { const imgs = JSON.parse(formData.images ?? "[]"); imgs[i] = e.target.value; setFormData({ ...formData, images: JSON.stringify(imgs) }); }} placeholder="https://..." className="flex-1" />
                <button onClick={() => { const imgs: string[] = JSON.parse(formData.images ?? "[]"); imgs.splice(i, 1); setFormData({ ...formData, images: JSON.stringify(imgs) }); }} className="shrink-0 px-2 text-xs text-red-400/60 hover:text-red-400 transition-colors">×</button>
              </div>
            ))}
            <div className="flex gap-2">
              <button onClick={() => { const imgs: string[] = JSON.parse(formData.images ?? "[]"); imgs.push(""); setFormData({ ...formData, images: JSON.stringify(imgs) }); }} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors"><Plus size={12} /> Add URL</button>
              <label className="flex cursor-pointer items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors"><Upload size={12} /> Upload<input type="file" accept="image/*" className="hidden" multiple onChange={async (e) => { const files = e.target.files; if (!files?.length) return; for (const file of files) { const fd = new FormData(); fd.append("file", file); try { const r = await fetch("/api/upload", { method: "POST", body: fd }); const d = await r.json(); if (r.ok) { const imgs: string[] = JSON.parse(formData.images ?? "[]"); imgs.push(d.url); setFormData({ ...formData, images: JSON.stringify(imgs) }); } } catch { /* */ } } }} /></label>
            </div>
          </div>
        </Field>
        <Field label="Specifications">
          <div className="space-y-2">
            {(JSON.parse(formData.specs ?? "[]") as { label: string; value: string }[]).map((spec, i) => (
              <div key={i} className="flex gap-2 items-start">
                <div className="flex-1 space-y-1">
                  <AdminInput value={spec.label} onChange={(e) => { const s: { label: string; value: string }[] = JSON.parse(formData.specs ?? "[]"); s[i].label = e.target.value; setFormData({ ...formData, specs: JSON.stringify(s) }); }} placeholder="Label (e.g. Metal)" className="text-[10px] uppercase tracking-wider" />
                  <AdminInput value={spec.value} onChange={(e) => { const s = JSON.parse(formData.specs ?? "[]"); s[i].value = e.target.value; setFormData({ ...formData, specs: JSON.stringify(s) }); }} placeholder="Value (e.g. 18K White Gold)" />
                </div>
                <button onClick={() => { const s: { label: string; value: string }[] = JSON.parse(formData.specs ?? "[]"); s.splice(i, 1); setFormData({ ...formData, specs: JSON.stringify(s) }); }} className="mt-1 shrink-0 px-2 text-xs text-red-400/60 hover:text-red-400 transition-colors">×</button>
              </div>
            ))}
            <button onClick={() => { const s: { label: string; value: string }[] = JSON.parse(formData.specs ?? "[]"); s.push({ label: "", value: "" }); setFormData({ ...formData, specs: JSON.stringify(s) }); }} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors"><Plus size={12} /> Add Spec</button>
          </div>
        </Field>
        <Field label="Features / Highlights">
          <div className="space-y-2">
            {(JSON.parse(formData.highlights ?? "[]") as string[]).map((h, i) => (
              <div key={i} className="flex gap-2 items-center">
                <AdminInput value={h} onChange={(e) => { const hs: string[] = JSON.parse(formData.highlights ?? "[]"); hs[i] = e.target.value; setFormData({ ...formData, highlights: JSON.stringify(hs) }); }} placeholder="e.g. GIA Certified Diamond" className="flex-1" />
                <button onClick={() => { const hs: string[] = JSON.parse(formData.highlights ?? "[]"); hs.splice(i, 1); setFormData({ ...formData, highlights: JSON.stringify(hs) }); }} className="shrink-0 px-2 text-xs text-red-400/60 hover:text-red-400 transition-colors">×</button>
              </div>
            ))}
            <button onClick={() => { const hs: string[] = JSON.parse(formData.highlights ?? "[]"); hs.push(""); setFormData({ ...formData, highlights: JSON.stringify(hs) }); }} className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors"><Plus size={12} /> Add Highlight</button>
          </div>
        </Field>
        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/5">
          <button onClick={() => setShowProductModal(false)} className="px-4 py-2 text-xs uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors">Cancel</button>
          <button onClick={handleSaveProduct} disabled={saving} className="px-5 py-2 text-xs uppercase tracking-wider bg-white/10 text-white/70 hover:bg-white/15 transition-colors disabled:opacity-40">
            {saving ? "Saving..." : editingProduct ? "Update" : "Create"}
          </button>
        </div>
      </Modal>

      {/* ─── Tracking Modal ─── */}
      <Modal open={!!showTrackingModal} onClose={() => setShowTrackingModal(null)} title="Add Tracking">
        <Field label="Tracking Number"><AdminInput value={trackingData.trackingNumber} onChange={(e) => setTrackingData({ ...trackingData, trackingNumber: e.target.value })} placeholder="e.g. 1Z999AA10123456784" autoFocus /></Field>
        <Field label="Carrier">
          <Select options={[{ value: "UPS", label: "UPS" }, { value: "FedEx", label: "FedEx" }, { value: "DHL", label: "DHL" }, { value: "USPS", label: "USPS" }]} value={trackingData.carrier} onChange={(v) => setTrackingData({ ...trackingData, carrier: v })} placeholder="Select carrier" />
        </Field>
        <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/5">
          <button onClick={() => setShowTrackingModal(null)} className="px-4 py-2 text-xs uppercase tracking-wider text-white/40 hover:text-white/70 transition-colors">Cancel</button>
          <button onClick={handleSaveTracking} disabled={saving || !trackingData.trackingNumber} className="px-5 py-2 text-xs uppercase tracking-wider bg-white/10 text-white/70 hover:bg-white/15 transition-colors disabled:opacity-40">
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </Modal>

      {/* ─── Message Modal ─── */}
      <Modal open={!!showMessageModal} onClose={() => setShowMessageModal(null)} title={showMessageModal?.name ?? "Message"}>
        {showMessageModal && (
          <>
            <div className="mb-5 space-y-1 bg-white/[0.03] px-4 py-3 text-xs">
              <p><span className="text-white/30 uppercase tracking-wider text-[10px]">Email:</span> <span className="text-white/60">{maskEmail(showMessageModal.email)}</span></p>
              {showMessageModal.subject && <p><span className="text-white/30 uppercase tracking-wider text-[10px]">Subject:</span> <span className="text-white/60">{showMessageModal.subject}</span></p>}
              <p><span className="text-white/30 uppercase tracking-wider text-[10px]">Date:</span> <span className="text-white/60">{formatDate(showMessageModal.createdAt)}</span></p>
            </div>
            <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">{showMessageModal.message}</p>
            <div className="flex justify-end gap-3 mt-6 pt-5 border-t border-white/5">
              <button onClick={() => handleDeleteMessage(showMessageModal.id)} className="px-4 py-2 text-xs uppercase tracking-wider text-red-400/60 hover:text-red-400 transition-colors">Delete</button>
              <button onClick={() => setShowMessageModal(null)} className="px-5 py-2 text-xs uppercase tracking-wider bg-white/10 text-white/70 hover:bg-white/15 transition-colors">Close</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}