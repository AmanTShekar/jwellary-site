"use client";

import { useState } from "react";

interface Collection { id: string; name: string; slug: string; description: string | null; image: string | null; _count: { products: number }; createdAt: string; }
interface Product { id: string; name: string; slug: string; description: string | null; price: number; images: string[]; specs: { label: string; value: string }[] | null; highlights: string[]; material: string | null; weight: string | null; collection: { id: string; name: string } | null; createdAt: string; }
interface ContactMsg { id: string; name: string; email: string; subject: string | null; message: string; read: boolean; createdAt: string; }

export default function useAdminMutations(refresh: () => void, setToast: (t: { message: string; type: "error" | "success" } | null) => void, endpoint: string, setMessages: React.Dispatch<React.SetStateAction<ContactMsg[]>>) {
  const [updating, setUpdating] = useState<string | null>(null);

  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showTrackingModal, setShowTrackingModal] = useState<string | null>(null);
  const [showMessageModal, setShowMessageModal] = useState<ContactMsg | null>(null);
  const [showConfirm, setShowConfirm] = useState<{ action: () => void; title: string; message: string } | null>(null);
  const [editingCollection, setEditingCollection] = useState<Collection | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState<Record<string, string>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [trackingData, setTrackingData] = useState({ trackingNumber: "", carrier: "" });

  const handleStatusUpdate = async (id: string, status: string, ep: string) => {
    setUpdating(id);
    try {
      const r = await fetch(`${ep}?id=${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      if (!r.ok) {
        const errorText = await r.text();
        throw new Error(errorText || `HTTP ${r.status}`);
      }
      setToast({ message: "Status updated", type: "success" });
      refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Update failed";
      setToast({ message, type: "error" });
    } finally {
      setUpdating(null);
    }
  };

  const handleSaveTracking = async () => {
    if (!showTrackingModal || !trackingData.trackingNumber) return;
    setSaving(true);
    try {
      const r = await fetch(`/api/admin/fulfillment?id=${showTrackingModal}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(trackingData) });
      if (!r.ok) {
        const errorText = await r.text();
        throw new Error(errorText || `HTTP ${r.status}`);
      }
      setShowTrackingModal(null);
      setTrackingData({ trackingNumber: "", carrier: "" });
      setToast({ message: "Tracking saved", type: "success" });
      refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Failed to save tracking";
      setToast({ message, type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const openCollectionForm = (c?: Collection) => {
    setEditingCollection(c ?? null);
    setFormData(c ? { name: c.name, slug: c.slug, description: c.description ?? "", image: c.image ?? "" } : { name: "", slug: "", description: "", image: "" });
    setFormErrors({}); setShowCollectionModal(true);
  };
  const handleSaveCollection = async () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = "Required";
    if (!formData.slug?.trim()) errors.slug = "Required";
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSaving(true);
    try {
      const url = editingCollection ? `/api/admin/collections?id=${editingCollection.id}` : "/api/admin/collections";
      const r = await fetch(url, { method: editingCollection ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      if (!r.ok) {
        const errorText = await r.text();
        throw new Error(errorText || `HTTP ${r.status}`);
      }
      setShowCollectionModal(false);
      setToast({ message: editingCollection ? "Collection updated" : "Collection created", type: "success" });
      refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Save failed";
      setToast({ message, type: "error" });
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteCollection = (id: string) => setShowConfirm({ title: "Delete Collection", message: "Products in this collection will be unlinked.", action: async () => { try { await fetch(`/api/admin/collections?id=${id}`, { method: "DELETE" }); setToast({ message: "Collection deleted", type: "success" }); refresh(); } catch { setToast({ message: "Delete failed", type: "error" }); } } });

  const openProductForm = (p?: Product) => {
    setEditingProduct(p ?? null);
    setFormData(p ? { name: p.name, slug: p.slug, price: String(p.price), description: p.description ?? "", material: p.material ?? "", weight: p.weight ?? "", images: JSON.stringify(p.images ?? []), specs: JSON.stringify(p.specs ?? []), highlights: JSON.stringify(p.highlights ?? []), collectionId: p.collection?.id ?? "" } : { name: "", slug: "", price: "", description: "", material: "", weight: "", images: "[]", specs: "[]", highlights: "[]", collectionId: "" });
    setFormErrors({}); setShowProductModal(true);
  };
  const handleSaveProduct = async () => {
    const errors: Record<string, string> = {};
    if (!formData.name?.trim()) errors.name = "Required";
    if (!formData.slug?.trim()) errors.slug = "Required";
    if (!formData.price || isNaN(Number(formData.price))) errors.price = "Valid number required";
    if (Object.keys(errors).length) { setFormErrors(errors); return; }
    setSaving(true);
    try {
      let images: string[] = [];
      try { images = JSON.parse(formData.images ?? "[]"); } catch { images = []; }
      let specs: { label: string; value: string }[] = [];
      try { specs = JSON.parse(formData.specs ?? "[]"); } catch { specs = []; }
      let highlights: string[] = [];
      try { highlights = JSON.parse(formData.highlights ?? "[]"); } catch { highlights = []; }
      const payload = {
        name: formData.name, slug: formData.slug, price: Number(formData.price),
        description: formData.description, material: formData.material,
        weight: formData.weight, images, specs, highlights,
        collectionId: formData.collectionId || undefined,
      };
      const url = editingProduct ? `/api/admin/products?id=${editingProduct.id}` : "/api/admin/products";
      const r = await fetch(url, { method: editingProduct ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!r.ok) {
        const errorText = await r.text();
        throw new Error(errorText || `HTTP ${r.status}`);
      }
      setShowProductModal(false);
      setToast({ message: editingProduct ? "Product updated" : "Product created", type: "success" });
      refresh();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Save failed";
      setToast({ message, type: "error" });
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteProduct = (id: string) => setShowConfirm({ title: "Delete Product", message: "This action cannot be undone.", action: async () => { try { await fetch(`/api/admin/products?id=${id}`, { method: "DELETE" }); setToast({ message: "Product deleted", type: "success" }); refresh(); } catch { setToast({ message: "Delete failed", type: "error" }); } } });

  const handleMarkRead = async (id: string) => {
    try { await fetch(`/api/admin/contacts?id=${id}`, { method: "PATCH" }); setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m))); if (showMessageModal?.id === id) setShowMessageModal((prev) => prev ? { ...prev, read: true } : null); } catch { /* ignore */ }
  };
  const handleDeleteMessage = (id: string) => setShowConfirm({ title: "Delete Message", message: "This action cannot be undone.", action: async () => { try { await fetch(`/api/admin/contacts?id=${id}`, { method: "DELETE" }); setMessages((prev) => prev.filter((m) => m.id !== id)); if (showMessageModal?.id === id) setShowMessageModal(null); setToast({ message: "Message deleted", type: "success" }); } catch { setToast({ message: "Delete failed", type: "error" }); } } });

  return {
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
  };
}