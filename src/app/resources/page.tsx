"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Plus,
  Heart,
  ExternalLink,
  ShoppingBag,
  MapPin,
  ShieldAlert,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  RESOURCE_SECTIONS,
  CHARITY_MERCH_ITEMS,
  TAIWAN_DISTRICTS,
  CharityMerchItem,
} from "@/lib/petConstants";
import { ImageUploader } from "@/components/ImageUploader";
import { SiteFooter } from "@/components/SiteFooter";
import { PageVisualHero } from "@/components/PageVisualHero";

const RESOURCE_TAB_VISUALS: Record<
  string,
  { image: string; accent: string; badgeClass: string; wide?: boolean }
> = {
  VET: {
    image: "/banners/vet-guide.jpg",
    accent: "from-sky-50 via-[#FAF8F3] to-amber-50/70",
    badgeClass: "bg-sky-200 text-sky-950",
    wide: true,
  },
  FOOD: {
    image: "/banners/neighborhood-care.jpg",
    accent: "from-amber-50 via-[#FAF8F3] to-orange-50/70",
    badgeClass: "bg-amber-200 text-stone-950",
  },
  HOME: {
    image: "/banners/lobby-hero.jpg",
    accent: "from-orange-50 via-[#FAF8F3] to-amber-50/70",
    badgeClass: "bg-orange-200 text-stone-950",
  },
  ADOPT: {
    image: "/rooms/adopt.jpg",
    accent: "from-emerald-50 via-[#FAF8F3] to-lime-50/70",
    badgeClass: "bg-emerald-200 text-emerald-950",
  },
  FUNDRAISE: {
    image: "/rooms/sos.jpg",
    accent: "from-rose-50 via-[#FAF8F3] to-amber-50/70",
    badgeClass: "bg-rose-200 text-rose-950",
  },
};

const CITIES = ["全台灣", ...Object.keys(TAIWAN_DISTRICTS)];

interface ResourceItem {
  id: string;
  section: string;
  title: string;
  summary: string;
  content: string;
  photoUrl: string;
  city: string;
  district: string;
  address: string;
  googleMapsUrl: string;
  externalUrl: string;
  is24Hour: boolean;
  targetAmount: number;
  likesCount: number;
  createdAt: string;
  author: {
    displayName: string;
    isVerifiedKeeper: boolean;
  };
}

function ResourcesContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "VET";
  const [tab, setTab] = useState<string>(initialTab);

  useEffect(() => {
    const qTab = searchParams.get("tab");
    if (qTab && qTab !== tab) {
      setTab(qTab);
    }
  }, [searchParams, tab]);
  const [city, setCity] = useState("全台灣");
  const [items, setItems] = useState<ResourceItem[]>([]);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(false);

  // 義賣累計數據
  const [merchStats, setMerchStats] = useState({ totalOrders: 0, totalAmount: 0 });
  const [orderTarget, setOrderTarget] = useState<CharityMerchItem | null>(null);
  const [buyerName, setBuyerName] = useState("");
  const [buyerContact, setBuyerContact] = useState("");
  const [orderQty, setOrderQty] = useState(1);
  const [orderNote, setOrderNote] = useState("");
  const [orderDone, setOrderDone] = useState(false);

  // 新增情報彈窗
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [formCity, setFormCity] = useState("台北市");
  const [formDistrict, setFormDistrict] = useState("大安區");
  const [address, setAddress] = useState("");
  const [mapsUrl, setMapsUrl] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [is24Hour, setIs24Hour] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    if (tab === "MERCH") {
      const res = await fetch("/api/charity-merch", { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setMerchStats({ totalOrders: d.totalOrders || 0, totalAmount: d.totalAmount || 0 });
      }
      return;
    }
    setLoading(true);
    try {
      const sp = new URLSearchParams({ section: tab });
      if (city !== "全台灣") sp.set("city", city);
      const res = await fetch(`/api/resources?${sp.toString()}`, { cache: "no-store" });
      if (res.ok) {
        const d = await res.json();
        setItems(d.items || []);
        setIsLoggedIn(Boolean(d.isLoggedIn));
      }
    } finally {
      setLoading(false);
    }
  }, [tab, city]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateResource(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: tab,
          title: title.trim(),
          content: content.trim(),
          city: formCity,
          district: formDistrict,
          address: address.trim(),
          googleMapsUrl: mapsUrl.trim(),
          externalUrl: externalUrl.trim(),
          photoUrl,
          is24Hour,
        }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      if (res.ok) {
        setShowAdd(false);
        setTitle("");
        setContent("");
        setAddress("");
        setMapsUrl("");
        setExternalUrl("");
        setPhotoUrl("");
        setIs24Hour(false);
        loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleLike(id: string) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, likesCount: i.likesCount + 1 } : i))
    );
    await fetch("/api/resources", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  }

  async function handleSubmitOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!orderTarget || !buyerName.trim() || !buyerContact.trim()) return;
    const res = await fetch("/api/charity-merch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        itemCode: orderTarget.code,
        buyerName: buyerName.trim(),
        contactInfo: buyerContact.trim(),
        quantity: orderQty,
        note: orderNote.trim(),
      }),
    });
    if (res.ok) {
      setOrderDone(true);
      loadData();
    }
  }

  const currentSection = RESOURCE_SECTIONS.find((s) => s.id === tab);

  return (
    <main className="min-h-screen px-3.5 pt-4 pb-10 space-y-4">
      <header className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 space-y-3">
        <div>
          <h1 className="text-lg font-black text-stone-950">
            📚 養寵必備情報 · 領養 · 公益義賣
          </h1>
          <p className="text-xs font-bold text-stone-600 mt-0.5">
            動物醫院、飼料評比、居家空間、浪浪領養與超可愛公益周邊全收錄！
          </p>
        </div>

        {/* 6 大視覺分區按鈕 */}
        <div className="grid grid-cols-3 gap-1.5">
          {RESOURCE_SECTIONS.map((s) => (
            <button
              key={s.id}
              onClick={() => setTab(s.id)}
              className={`py-2 px-2 rounded-2xl text-xs font-black border-2 transition ${
                tab === s.id
                  ? `${s.accent} border-stone-900 shadow-[0_3px_0_0_#1c1917]`
                  : "bg-[#FAF6F0] text-stone-800 border-stone-300"
              }`}
            >
              {s.emoji} {s.label.slice(0, 4)}
            </button>
          ))}
          <button
            onClick={() => setTab("MERCH")}
            className={`py-2 px-2 rounded-2xl text-xs font-black border-2 transition ${
              tab === "MERCH"
                ? "bg-pink-300 text-stone-950 border-stone-900 shadow-[0_3px_0_0_#1c1917]"
                : "bg-[#FAF6F0] text-stone-800 border-stone-300"
            }`}
          >
            🛍️ 公益周邊
          </button>
        </div>
      </header>

      {/* 公益狗狗周邊義賣分頁 */}
      {tab === "MERCH" ? (
        <section className="space-y-3.5">
          <div className="bg-gradient-to-br from-rose-100 via-amber-50 to-orange-100 rounded-3xl border-2 border-stone-900 overflow-hidden shadow-[0_4px_0_0_#1c1917]">
            <div className="relative h-48 w-full overflow-hidden border-b-2 border-stone-900/20 bg-[#fff7ec]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/banners/charity-merch.jpg"
                alt="可愛狗狗公益聯名周邊插畫展示"
                className="w-full h-full object-cover object-center"
              />
              <span className="absolute top-3 right-3 text-xs font-black bg-white/95 px-2.5 py-1 rounded-full border-2 border-stone-900 shadow-sm">
                已應援 {merchStats.totalOrders} 份
              </span>
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-black text-stone-950 flex items-center gap-1.5">
                  <ShoppingBag className="w-4 h-4 text-rose-600" />
                  可愛狗狗周邊 × 公益團體聯名義賣
                </span>
              </div>
              <p className="text-xs font-bold text-stone-700 leading-relaxed">
                每一件可愛狗狗周邊都搭配合作合法動保公益團體進行義賣，慢慢累積<strong>「急難救助與浪浪飼料急救費」</strong>，讓毛孩在緊急時刻多一份希望！
              </p>
              <div className="bg-white/90 rounded-2xl p-2.5 border border-stone-300 text-xs font-black text-rose-800">
                💛 目前累計愛心登記金額：NT$ {merchStats.totalAmount.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {CHARITY_MERCH_ITEMS.map((m) => (
              <div
                key={m.code}
                className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 flex gap-3.5 items-center"
              >
                <div
                  className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${m.bgClass} border-2 border-stone-900 flex items-center justify-center text-4xl shrink-0`}
                >
                  {m.emoji}
                </div>
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black bg-amber-200 text-stone-950 px-2 py-0.5 rounded-full">
                      {m.tag}
                    </span>
                    <span className="text-sm font-black text-rose-700">
                      NT$ {m.price}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-stone-950 leading-snug">
                    {m.name}
                  </h3>
                  <p className="text-[11px] font-medium text-stone-600 leading-snug">
                    {m.desc}
                  </p>
                  <p className="text-[10px] font-bold text-emerald-700">
                    ✨ {m.fundPurpose}
                  </p>
                  <button
                    onClick={() => {
                      setOrderTarget(m);
                      setOrderDone(false);
                      setOrderQty(1);
                    }}
                    className="btn-3d-sm mt-1.5 bg-rose-300 text-stone-950 px-3 py-1.5 rounded-xl text-xs font-black"
                  >
                    💝 愛心義賣登記
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        /* 情報 / 領養 / 急難救助討論分頁 */
        <section className="space-y-3">
          {currentSection && (() => {
            const visual = RESOURCE_TAB_VISUALS[currentSection.id] || RESOURCE_TAB_VISUALS.VET;
            return (
              <div className="space-y-3">
                {visual.wide ? (
                  <div className="bg-gradient-to-br from-sky-50 via-[#FAF8F3] to-amber-50 rounded-3xl border-2 border-stone-900 overflow-hidden shadow-[0_4px_0_0_#1c1917]">
                    <div className="relative h-44 w-full overflow-hidden border-b-2 border-stone-900/20 bg-[#FAF8F3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={visual.image}
                        alt={currentSection.label}
                        className="w-full h-full object-cover object-center"
                      />
                      <span className="absolute top-3 left-3 text-xs font-black bg-white/95 text-[#2B2B2B] px-2.5 py-1 rounded-full border-2 border-stone-900 shadow-sm">
                        {currentSection.emoji} {currentSection.label}
                      </span>
                    </div>
                    <div className="p-3.5">
                      <p className="text-xs font-bold text-stone-700 leading-relaxed">
                        {currentSection.desc}
                      </p>
                    </div>
                  </div>
                ) : (
                  <PageVisualHero
                    imageSrc={visual.image}
                    imageAlt={currentSection.label}
                    badge={`${currentSection.emoji} ${currentSection.label}`}
                    title={currentSection.label}
                    description={currentSection.desc}
                    accentClass={visual.accent}
                    badgeClass={visual.badgeClass}
                  />
                )}

                <div className="bg-[#FAF8F3] rounded-2xl border-2 border-stone-900 p-3.5 space-y-2.5">

              {tab === "FUNDRAISE" && (
                <div className="bg-amber-50 border border-amber-400 rounded-xl p-2.5 text-[11px] font-bold text-stone-800 flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    依台灣《公益勸募條例》，本區為急難資訊公開討論與轉介空間，站方不經手私人款項；如需捐款請直接聯繫合法立案公益團體或動物醫院醫療專案。
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-black bg-[#FAF6F0]"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() => {
                    if (!isLoggedIn) {
                      window.location.href = "/login";
                      return;
                    }
                    setShowAdd(true);
                  }}
                  className="btn-3d-sm flex-1 bg-emerald-300 text-stone-950 py-2 px-3 rounded-xl text-xs font-black inline-flex items-center justify-center gap-1"
                >
                  <Plus className="w-4 h-4" />
                  分享{currentSection.label}
                </button>
              </div>
                </div>
              </div>
            );
          })()}

          {loading ? (
            <div className="bg-white rounded-3xl border-2 border-stone-200 p-8 text-center text-sm font-bold text-stone-500">
              載入中…
            </div>
          ) : items.length === 0 ? (
            <div className="bg-white rounded-3xl border-2 border-stone-900 p-6 text-center space-y-2">
              <div className="text-3xl">{currentSection?.emoji}</div>
              <p className="text-sm font-black text-stone-900">
                目前還沒有這區的分享，歡迎成為第一位熱心飼主！
              </p>
            </div>
          ) : (
            items.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-3xl border-2 border-stone-900 shadow-[0_4px_0_0_#1c1917] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-stone-100 border border-stone-300 text-stone-800">
                      <MapPin className="w-3 h-3 inline mr-0.5" />
                      {item.city}
                      {item.district}
                    </span>
                    {item.is24Hour && (
                      <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-rose-600 text-white">
                        🚑 24H 急診
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-bold text-stone-500">
                    {new Date(item.createdAt).toLocaleDateString("zh-TW")}
                  </span>
                </div>

                <h3 className="text-base font-black text-stone-950">
                  {item.title}
                </h3>

                {item.photoUrl && (
                  <div className="rounded-2xl overflow-hidden border border-stone-200 max-h-56">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.photoUrl}
                      alt={item.title}
                      className="w-full max-h-56 object-cover"
                    />
                  </div>
                )}

                <p className="text-xs font-medium text-stone-700 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>

                {(item.address || item.googleMapsUrl || item.externalUrl) && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {item.googleMapsUrl && (
                      <a
                        href={item.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-xl inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        Google 地圖導航
                      </a>
                    )}
                    {item.externalUrl && (
                      <a
                        href={item.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-black text-sky-800 bg-sky-100 px-2.5 py-1 rounded-xl inline-flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        相關連結 / 公益頁面
                      </a>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                  <span className="text-[11px] font-bold text-stone-500">
                    分享飼主：{item.author.displayName}
                    {item.author.isVerifiedKeeper ? " 🏅" : ""}
                  </span>
                  <button
                    onClick={() => handleLike(item.id)}
                    className="btn-3d-sm bg-amber-100 text-stone-900 px-3 py-1 rounded-xl text-xs font-black inline-flex items-center gap-1"
                  >
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    實用收藏 {item.likesCount}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      <SiteFooter />

      {/* 新增情報彈窗 */}
      {showAdd && currentSection && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border-2 border-stone-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-950">
                {currentSection.emoji} 新增{currentSection.label}
              </h3>
              <button onClick={() => setShowAdd(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateResource} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={formCity}
                  onChange={(e) => {
                    setFormCity(e.target.value);
                    setFormDistrict(TAIWAN_DISTRICTS[e.target.value]?.[0] || "");
                  }}
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
                >
                  {Object.keys(TAIWAN_DISTRICTS).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  value={formDistrict}
                  onChange={(e) => setFormDistrict(e.target.value)}
                  className="rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-bold bg-[#FAF6F0]"
                >
                  {(TAIWAN_DISTRICTS[formCity] || []).map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="標題（例如：大安區超溫柔 24H 動物醫院推薦）"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
              />
              {tab === "VET" && (
                <label className="flex items-center gap-2 text-xs font-black text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                  <input
                    type="checkbox"
                    checked={is24Hour}
                    onChange={(e) => setIs24Hour(e.target.checked)}
                  />
                  這間醫院有提供 24 小時夜間急診
                </label>
              )}
              <textarea
                required
                rows={4}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="詳細經驗分享、聯絡資訊或送養條件…"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
              />
              <ImageUploader
                value={photoUrl}
                onChange={setPhotoUrl}
                label="附上照片（選填）"
                aspectClass="h-32"
              />
              <input
                value={mapsUrl}
                onChange={(e) => setMapsUrl(e.target.value)}
                placeholder="Google Maps 網址（選填）"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-medium bg-[#FAF6F0]"
              />
              <input
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="相關粉專／合法公益協會連結（選填）"
                className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-xs font-medium bg-[#FAF6F0]"
              />
              <button
                type="submit"
                disabled={saving}
                className="btn-3d w-full bg-emerald-300 text-stone-950 py-3 rounded-2xl text-sm font-black"
              >
                {saving ? "發佈中…" : "送出分享 🐾"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 公益周邊義賣登記彈窗 */}
      {orderTarget && (
        <div className="fixed inset-0 z-50 bg-stone-950/60 flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl border-2 border-stone-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-stone-950">
                💝 公益義賣應援登記
              </h3>
              <button onClick={() => setOrderTarget(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderDone ? (
              <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <p className="text-sm font-black text-emerald-950">
                  已收到你的愛心登記！感謝一起累積浪浪急難與飼料急救金 🐾
                </p>
                <p className="text-xs text-stone-600">
                  站長馬吉與合作公益夥伴將透過你留下的聯絡方式與你確認後續寄送與匯款至公益專戶資訊。
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="space-y-3">
                <div className="bg-rose-50 rounded-2xl p-3 border border-rose-200 text-xs font-black text-stone-900">
                  {orderTarget.emoji} {orderTarget.name}（NT$ {orderTarget.price} / 件）
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs font-black text-stone-800">你的稱呼 *</label>
                    <input
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-black text-stone-800">數量</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={orderQty}
                      onChange={(e) => setOrderQty(Number(e.target.value) || 1)}
                      className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-bold bg-[#FAF6F0]"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">聯絡方式（LINE ID / Email / 手機）*</label>
                  <input
                    required
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-stone-800">備註（給毛孩的祝福）</label>
                  <input
                    value={orderNote}
                    onChange={(e) => setOrderNote(e.target.value)}
                    placeholder="希望所有狗狗都健康平安"
                    className="w-full rounded-xl border-2 border-stone-300 px-3 py-2 text-sm font-medium bg-[#FAF6F0]"
                  />
                </div>
                <button
                  type="submit"
                  className="btn-3d w-full bg-rose-400 text-stone-950 py-3 rounded-2xl text-sm font-black"
                >
                  確認登記應援（小計 NT$ {(orderTarget.price * orderQty).toLocaleString()}）
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

export default function ResourcesPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-sm font-bold text-stone-500">
          載入養寵情報與公益專區中…
        </div>
      }
    >
      <ResourcesContent />
    </Suspense>
  );
}
