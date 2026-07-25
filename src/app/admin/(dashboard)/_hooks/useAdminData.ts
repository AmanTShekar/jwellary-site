"use client";

import { useState, useEffect, useCallback } from "react";

interface Analytics {
  totalOrders: number; totalRevenue: number; monthOrders: number; monthRevenue: number;
  totalBookings: number; totalCustomOrders: number; unreadMessages: number; totalProducts: number;
  ordersByStatus: Record<string, number>; bookingsByStatus: Record<string, number>;
  recentOrders: { id: string; total: number; status: string; createdAt: string; user: { name: string | null } }[];
}
interface Collection { id: string; name: string; slug: string; description: string | null; image: string | null; _count: { products: number }; createdAt: string; }
interface Product { id: string; name: string; slug: string; description: string | null; price: number; images: string[]; specs: { label: string; value: string }[] | null; highlights: string[]; material: string | null; weight: string | null; collection: { id: string; name: string } | null; createdAt: string; }
interface ContactMsg { id: string; name: string; email: string; subject: string | null; message: string; read: boolean; createdAt: string; }

export default function useAdminData(tab: string) {
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "error" | "success" } | null>(null);

  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [listData, setListData] = useState<Record<string, unknown>[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [messages, setMessages] = useState<ContactMsg[]>([]);

  const fetchAnalytics = useCallback(async () => { const r = await fetch("/api/admin/analytics"); if (!r.ok) throw Error(); setAnalytics(await r.json()); }, []);
  const fetchList = useCallback(async (endpoint: string) => { const r = await fetch(endpoint, { method: "QUERY", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ limit: 50 }) }); if (!r.ok) throw Error(); const j = await r.json(); setListData(j.data ?? j.orders ?? j.bookings ?? []); }, []);
  const fetchCollections = useCallback(async () => { const r = await fetch("/api/admin/collections"); if (!r.ok) throw Error(); setCollections((await r.json()).collections ?? []); }, []);
  const fetchProducts = useCallback(async () => { const r = await fetch("/api/admin/products", { method: "QUERY", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ limit: 100 }) }); if (!r.ok) throw Error(); setProducts((await r.json()).data ?? []); }, []);
  const fetchMessages = useCallback(async () => { const r = await fetch("/api/admin/contacts", { method: "QUERY", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ limit: 50 }) }); if (!r.ok) throw Error(); setMessages((await r.json()).data ?? []); }, []);

  const NAV = [
    { id: "analytics", label: "Dashboard", icon: "Home" },
    { id: "orders", label: "Orders", icon: "ShoppingBag", endpoint: "/api/admin/orders" },
    { id: "bookings", label: "Bookings", icon: "Calendar", endpoint: "/api/admin/bookings" },
    { id: "custom", label: "Custom Orders", icon: "Gem", endpoint: "/api/admin/custom-orders" },
    { id: "products", label: "Products", icon: "Package" },
    { id: "collections", label: "Collections", icon: "LayoutDashboard" },
    { id: "messages", label: "Messages", icon: "Mail" },
  ];
  const current = NAV.find((n) => n.id === tab);

  const refresh = useCallback(() => {
    setLoading(true); setToast(null);
    const p: Promise<void>[] = [];
    if (tab === "analytics") p.push(fetchAnalytics());
    else if (tab === "products") p.push(fetchProducts());
    else if (tab === "collections") p.push(fetchCollections());
    else if (tab === "messages") p.push(fetchMessages());
    else if (current && "endpoint" in current) p.push(fetchList(current.endpoint!));
    Promise.all(p).catch(() => setToast({ message: "Failed to load data", type: "error" })).finally(() => setLoading(false));
  }, [tab, current, fetchAnalytics, fetchList, fetchProducts, fetchCollections, fetchMessages]);

  useEffect(() => { refresh(); }, [refresh]);

  return {
    loading, toast, setToast,
    analytics, listData, collections, products, messages,
    setCollections, setProducts, setMessages,
    refresh, fetchList,
  };
}