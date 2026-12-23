"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck, ShoppingBag, MessageSquare, Check, X } from "lucide-react";

interface KeeperApplicant {
  id: string;
  displayName: string;
  email: string | null;
  city: string;
  district: string;
  isVerifiedKeeper: boolean;
  keeperStatus: string;
  keeperDistricts: string;
  keeperExperience: string;
  keeperProofImage: string;
  keeperHelpCount: number;
}

interface MerchOrder {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  buyerName: string;
  contactInfo: string;
  note: string;
  status: string;
  createdAt: string;
}

interface ContactMsg {
  id: string;
  senderName: string;
  contactInfo: string;
  content: string;
  createdAt: string;
}

export default function AdminPage() {
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [applicants, setApplicants] = useState<KeeperApplicant[]>([]);
  const [merchOrders, setMerchOrders] = useState<MerchOrder[]>([]);
  const [contacts, setContacts] = useState<ContactMsg[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [kRes, rRes] = await Promise.all([
        fetch("/api/admin/keepers", { cache: "no-store" }),
        fetch("/api/admin/reports", { cache: "no-store" }),
      ]);
      if (kRes.status === 404 || rRes.status === 404) {
        setNotFound(true);
        return;
      }
      if (kRes.ok) {
        const kd = await kRes.json();
        setApplicants(kd.applicants || []);
        setMerchOrders(kd.merchOrders || []);
      }
      if (rRes.ok) {
        const rd = await rRes.json();
        setContacts(rd.contacts || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function decideKeeper(userId: string, approve: boolean) {
    await fetch("/api/admin/keepers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, approve }),
    });
    load();
  }

  if (loading) {
    return (
      <main className="p-8 text-center text-sm font-bold text-stone-500">
        載入中…
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="text-4xl font-black text-stone-300">404</div>
        <h1 className="text-lg font-black text-stone-900">找不到這個頁面</h1>
        <Link
          href="/"
          className="btn-3d-sm bg-orange-400 text-stone-950 px-4 py-2 rounded-xl text-xs font-black"
        >
          回到首頁
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-4 pt-4 pb-12 space-y-5">
      <div className="bg-white rounded-3xl border-2 border-stone-900 p-4 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-black text-stone-950">
            🐾 站長馬吉管理中心
          </h1>
          <p className="text-xs font-bold text-stone-500">
            認證良人審核 · 公益義賣登記 · 站內信
          </p>
        </div>
        <Link href="/" className="text-xs font-black text-orange-700 underline">
          回首頁
        </Link>
      </div>

      {/* 認證良人審核 */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          認證良人申請名單 ({applicants.length})
        </h2>
        {applicants.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-4 text-xs text-stone-500 font-bold">
            目前沒有良人申請紀錄
          </div>
        ) : (
          applicants.map((a) => (
            <div
              key={a.id}
              className="bg-white rounded-2xl border-2 border-stone-900 p-4 space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-black text-stone-950">
                  {a.displayName}（{a.city}
                  {a.district}）
                </div>
                <span
                  className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                    a.keeperStatus === "APPROVED"
                      ? "bg-emerald-200 text-emerald-950"
                      : a.keeperStatus === "PENDING"
                      ? "bg-amber-200 text-stone-950"
                      : "bg-rose-200 text-rose-950"
                  }`}
                >
                  {a.keeperStatus}
                </span>
              </div>
              <div className="text-xs font-bold text-stone-600">
                可支援區域：{a.keeperDistricts}
              </div>
              <p className="text-xs text-stone-700 bg-[#FAF6F0] p-2.5 rounded-xl">
                {a.keeperExperience}
              </p>
              {a.keeperProofImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={a.keeperProofImage}
                  alt="佐證照"
                  className="w-full max-h-48 object-cover rounded-xl border border-stone-200"
                />
              )}
              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => decideKeeper(a.id, true)}
                  className="btn-3d-sm flex-1 bg-emerald-300 text-stone-950 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  核准認證良人 🏅
                </button>
                <button
                  onClick={() => decideKeeper(a.id, false)}
                  className="btn-3d-sm flex-1 bg-rose-200 text-rose-950 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1"
                >
                  <X className="w-4 h-4" />
                  退回
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      {/* 公益義賣登記名單 */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
          <ShoppingBag className="w-4 h-4 text-rose-600" />
          公益周邊義賣登記 ({merchOrders.length})
        </h2>
        {merchOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-4 text-xs text-stone-500 font-bold">
            尚無義賣登記
          </div>
        ) : (
          merchOrders.map((o) => (
            <div
              key={o.id}
              className="bg-white rounded-2xl border border-stone-300 p-3 text-xs space-y-1"
            >
              <div className="font-black text-stone-950">
                {o.itemName} × {o.quantity}（NT${" "}
                {(o.quantity * o.unitPrice).toLocaleString()}）
              </div>
              <div className="font-bold text-stone-700">
                登記人：{o.buyerName} · 聯絡：{o.contactInfo}
              </div>
              {o.note && <div className="text-stone-500">祝福：{o.note}</div>}
            </div>
          ))
        )}
      </section>

      {/* 給站長馬吉的私信 */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-black text-stone-950 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-orange-600" />
          給站長馬吉的私信 ({contacts.length})
        </h2>
        {contacts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-4 text-xs text-stone-500 font-bold">
            目前沒有新私信
          </div>
        ) : (
          contacts.map((c) => (
            <div
              key={c.id}
              className="bg-white rounded-2xl border border-stone-300 p-3 text-xs space-y-1"
            >
              <div className="font-black text-stone-950">
                {c.senderName}{" "}
                <span className="font-normal text-stone-500">
                  ({c.contactInfo || "未留聯絡方式"})
                </span>
              </div>
              <p className="text-stone-700 whitespace-pre-line">{c.content}</p>
            </div>
          ))
        )}
      </section>
    </main>
  );
}
