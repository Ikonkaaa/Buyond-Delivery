import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft, Package, Search, User, ShieldAlert, ChevronDown, Calendar, ImagePlus, Clock, X } from "lucide-react";

export const Route = createFileRoute("/admin")({
component: AdminPage,
});

type Order = {
id: string;
user_id: string;
product_link: string;
description: string;
status: string;
created_at: string;
image_urls: string[] | null;
profiles?: { username: string; contact?: string };
track_number?: string | null;
};

type Profile = {
id: string;
username: string;
contact?: string;
};

const STATUSES = ["Новый", "Выкуплен", "На складе в Китае", "В пути", "Доставлен"];

function getShortId(userId: string) {
let hash = 0;
for (let i = 0; i < userId.length; i++) {
hash = userId.charCodeAt(i) + ((hash << 5) - hash);
}
return `BYD-${Math.abs(hash % 9000) + 1000}`;
}

// Компонент для сворачивания длинных ссылок
function UrlCollapse({ url }: { url: string }) {
const [expanded, setExpanded] = useState(false);
const [isOverflowing, setIsOverflowing] = useState(false);
const ref = useRef<HTMLDivElement>(null);

useEffect(() => {
const el = ref.current;
if (!el) return;
setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
}, [url]);

return (
<div className="mb-2 max-w-full">
<a
ref={ref as any}
href={url}
target="_blank"
rel="noreferrer"
className={`text-gold text-sm bg-gold/5 border border-gold/20 rounded-md px-2 py-1 break-all block cursor-pointer transition-all hover:bg-gold/10 ${ expanded ? "" : "line-clamp-2" }`}
>
{url}
</a>

  {isOverflowing && (
    <button
      onClick={() => setExpanded(prev => !prev)}
      className="text-[11px] text-muted-foreground hover:text-gold mt-1 flex items-center gap-1 transition-colors"
    >
      {expanded ? "Свернуть ▲" : "Развернуть ▼"}
    </button>
  )}
</div>
);
}

function AdminPage() {
const [orders, setOrders] = useState<Order[]>([]);
const [loading, setLoading] = useState(true);
const [isAdmin, setIsAdmin] = useState(false);
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [openUsers, setOpenUsers] = useState<Record<string, boolean>>({});
const navigate = useNavigate();
const [searchQuery, setSearchQuery] = useState("");
const [statusFilter, setStatusFilter] = useState("Все");

const [selectedOrderHistory, setSelectedOrderHistory] = useState<{ orderId: string, statuses: any[] } | null>(null);
const [uploadingPhotoId, setUploadingPhotoId] = useState<string | null>(null);
const fileInputRef = useRef<HTMLInputElement>(null);
const [orderPhotos, setOrderPhotos] = useState<Record<string, string[]>>({});

useEffect(() => {
const checkAdminAndFetchData = async () => {
const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    navigate({ to: "/" });
    return;
  }

  const username = (user.user_metadata as any)?.username || "";

  if (username !== "nikon") {
    setIsAdmin(false);
    setLoading(false);
    return;
  }

  setIsAdmin(true);

  const { data: ordersData, error: ordersError } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (ordersError) {
    toast.error("Ошибка загрузки заказов", { description: ordersError.message });
    setLoading(false);
    return;
  }

  const { data: profilesData } = await supabase.from("profiles").select("id, username, contact");

  const profilesMap = new Map<string, string>();
  if (profilesData) {
    profilesData.forEach((p: Profile) => profilesMap.set(p.id, p.username));
  }

  const mergedOrders = (ordersData || []).map((order: Order) => ({
    ...order,
    profiles: {
  username: profilesMap.get(order.user_id) || "Неизвестный",
  contact: profilesData?.find(p => p.id === order.user_id)?.contact || undefined,
},
    contact: profilesData?.find(p => p.id === order.user_id)?.contact || "Нет контакта"
  }));

  const { data: photosData } = await supabase.from("order_photos").select("*");
  console.log("raw photosData:", photosData);
  const photosMap: Record<string, string[]> = {};

  if (photosData) {
    photosData.forEach((p: any) => {
      if (!photosMap[p.order_id]) photosMap[p.order_id] = [];
      if (p.image_url !== null && p.image_url !== undefined) {
        photosMap[p.order_id]!.push(String(p.image_url));
      }
    });
    console.log("📸 photosMap:", photosMap);
console.log("📦 orders ids:", mergedOrders.map(o => ({ id: o.id, desc: o.description })));
  }setOrderPhotos(photosMap);
  setOrders(mergedOrders);
  setLoading(false);
};

checkAdminAndFetchData();
}, [navigate]);

const handleStatusChange = async (orderId: string, newStatus: string) => {
setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));

const { error } = await supabase
  .from("orders")
  .update({ status: newStatus })
  .eq("id", orderId);

if (error) {
  toast.error("Ошибка обновления статуса", { description: error.message });
} else {
  const { error: historyError } = await supabase.from("order_statuses").insert([{ order_id: orderId, status: newStatus }]);
  if (historyError) {
    toast.error("Статус изменен, но история не записалась", { description: historyError.message });
  } else {
    toast.success(`Статус изменен на "${newStatus}"`);
  }
}
};

const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, orderId: string) => {
const file = e.target.files?.[0];
if (!file) return;

setUploadingPhotoId(orderId);
try {
  const fileExt = file.name.split('.').pop();
  const fileName = `report-${orderId}-${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage.from('screenshots').upload(fileName, file);
  if (uploadError) throw uploadError;

  const { data: publicUrlData } = supabase.storage.from('screenshots').getPublicUrl(fileName);

  const { error: dbError } = await supabase.from("order_photos").insert([{ order_id: orderId, image_url: publicUrlData.publicUrl }]);
  if (dbError) throw dbError;

  setOrderPhotos(prev => ({
  ...prev,
  [orderId]: [...(prev[orderId] || []), publicUrlData.publicUrl],
}));

toast.success("Фотоотчет загружен!");
} catch (err: any) {
  toast.error("Ошибка загрузки фото", { description: err.message });
} finally {
  setUploadingPhotoId(null);
}
};

const handleDeleteReportPhoto = async (orderId: string, photoUrl: string) => {
if (!window.confirm("Удалить это фото из отчета?")) return;

try {
// 1. Удаляем из базы по order_id + image_url (точное совпадение)
const { error: dbError } = await supabase
.from("order_photos")
.delete()
.eq("order_id", orderId)
.eq("image_url", photoUrl);

if (dbError) throw dbError;

// 2. Удаляем из Storage
const fileName = photoUrl.split('/').pop()?.split('?')[0];
if (fileName) {
  await supabase.storage.from('screenshots').remove([fileName]);
}

// 3. Обновляем UI
setOrderPhotos(prev => ({
  ...prev,
  [orderId]: (prev[orderId] || []).filter(url => url !== photoUrl)
}));

toast.success("Фотоотчет удален");
} catch (err: any) {
toast.error("Ошибка удаления", { description: err.message });
}
};

const openHistory = async (orderId: string) => {
  console.log("🔍 openHistory вызван с orderId:", orderId);

  const { data, error } = await supabase
    .from("order_statuses")
    .select("*")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });

  console.log("📦 Ответ Supabase:", { data, error });

  if (error) {
    toast.error("Ошибка загрузки истории", { description: error.message });
    return;
  }
  setSelectedOrderHistory({ orderId, statuses: data || [] });
};

const handleDeleteHistoryStatus = async (statusId: string) => {
  if (!window.confirm("Удалить эту запись из истории?")) return;

  const { error } = await supabase
    .from("order_statuses")
    .delete()
    .eq("id", statusId);

  if (error) {
    toast.error("Ошибка удаления", { description: error.message });
    return;
  }

  setSelectedOrderHistory(prev =>
    prev ? { ...prev, statuses: prev.statuses.filter(s => s.id !== statusId) } : null
  );

  toast.success("Запись удалена из истории");
};

const toggleUser = (username: string) => {
setOpenUsers(prev => ({ ...prev, [username]: !prev[username] }));
};

if (loading) {
return (
<div className="container mx-auto px-4 sm:px-6 py-8 max-w-6xl animate-pulse">
<div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
<div className="flex items-center gap-3">
<div className="w-10 h-10 rounded-xl bg-border"></div>
<div>
<div className="h-6 w-32 bg-border rounded mb-2"></div>
<div className="h-3 w-24 bg-border rounded"></div>
</div>
</div>
<div className="h-9 w-24 bg-border rounded-full"></div>
</div>
<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
{[1, 2, 3, 4].map((i) => (
<div key={i} className="bg-glass border border-border rounded-2xl p-4 h-24">
<div className="h-3 w-16 bg-border rounded mb-3"></div>
<div className="h-7 w-10 bg-border rounded"></div>
</div>
))}
</div>
<div className="space-y-4">
{[1, 2, 3].map((i) => (
<div key={i} className="rounded-2xl border border-border bg-glass p-4 h-20">
<div className="flex items-center gap-2">
<div className="w-5 h-5 rounded-full bg-border"></div>
<div className="h-5 w-32 bg-border rounded"></div>
<div className="h-5 w-20 bg-border rounded-full ml-auto"></div>
</div>
</div>
))}
</div>
</div>
);
}

if (!isAdmin) {
return (
<div className="flex h-[calc(100vh-80px)] flex-col items-center justify-center text-center px-4"><ShieldAlert className="w-20 h-20 text-red-500 mb-4" />
<h1 className="text-3xl font-bold text-foreground mb-2">Доступ запрещен</h1>
<Button onClick={() => navigate({ to: "/dashboard" })}>Вернуться в кабинет</Button>
</div>
);
}

const filteredOrders = orders.filter(order => {
  const q = searchQuery.toLowerCase().trim();

  const userShortId = getShortId(order.user_id).toLowerCase();
  const matchesSearch =
    !q ||
    userShortId.includes(q) ||
    (order.track_number && order.track_number.toLowerCase().includes(q)) ||
    order.description.toLowerCase().includes(q) ||
    order.product_link.toLowerCase().includes(q) ||
    (order.profiles?.username || "").toLowerCase().includes(q);

  const matchesStatus = statusFilter === "Все" || order.status === statusFilter;

  return matchesSearch && matchesStatus;
});

const groupedByUser = filteredOrders.reduce((acc, order) => {
const uname = order.profiles?.username || "Неизвестный";
if (!acc[uname]) acc[uname] = [];
acc[uname].push(order);
return acc;
}, {} as Record<string, Order[]>);

return (
<div className="container mx-auto px-4 sm:px-6 py-8 max-w-6xl">
<input type="file" accept="image/*" ref={fileInputRef} className="hidden" onChange={(e) => {
const orderId = uploadingPhotoId;
if (orderId) handlePhotoUpload(e, orderId);
}} />

  <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-gold/10 flex items-center justify-center border border-gold/20">
        <Package className="w-5 h-5 text-gold" />
      </div>
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground">Админ-панель</h1>
        <p className="text-xs text-muted-foreground">Управление всеми заказами</p>
      </div>
    </div>
    <Button onClick={() => navigate({ to: "/dashboard" })} variant="outline" className="rounded-full gap-2">
      <ArrowLeft className="w-4 h-4" /> Назад
    </Button>
  </div>

  <div className="mb-6 flex flex-col sm:flex-row gap-3">
  <div className="relative flex-1">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
    <input
      type="text"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      placeholder="Поиск по ID (BYD-XXXX), треку, описанию..."
      className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background/50 text-foreground focus:border-gold focus:outline-none"
    />
  </div>
  <select
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
    className="rounded-xl border border-border bg-background/50 px-4 py-3 text-sm text-foreground focus:border-gold focus:outline-none cursor-pointer"
  >
    <option value="Все">Все статусы</option>
    {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
  </select>
</div>

  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
  <div className="bg-glass border border-border rounded-2xl p-4">
    <p className="text-xs text-muted-foreground mb-1">Всего заказов</p>
    <p className="text-2xl font-bold text-foreground">{orders.length}</p>
  </div>
  <div className="bg-glass border border-border rounded-2xl p-4">
    <p className="text-xs text-muted-foreground mb-1">Новые</p>
    <p className="text-2xl font-bold text-blue-400">{orders.filter(o => o.status === 'Новый').length}</p>
  </div>
  <div className="bg-glass border border-border rounded-2xl p-4">
    <p className="text-xs text-muted-foreground mb-1">На складе в Китае</p>
    <p className="text-2xl font-bold text-purple-400">{orders.filter(o => o.status === 'На складе в Китае').length}</p>
  </div>
  <div className="bg-glass border border-border rounded-2xl p-4">
    <p className="text-xs text-muted-foreground mb-1">В работе</p>
    <p className="text-2xl font-bold text-gold">{orders.filter(o => o.status !== 'Доставлен' && o.status !== 'Новый' && o.status !== 'На складе в Китае').length}</p>
  </div>
  <div className="bg-glass border border-border rounded-2xl p-4">
    <p className="text-xs text-muted-foreground mb-1">Доставлено</p>
    <p className="text-2xl font-bold text-green-500">{orders.filter(o => o.status === 'Доставлен').length}</p>
  </div>
</div>

  <div className="space-y-4">
    {Object.entries(groupedByUser).map(([username, userOrders]) => (
      <div key={username} className="rounded-2xl border border-border bg-glass overflow-hidden transition-all duration-300">
        <button
          onClick={() => toggleUser(username)}
          className="w-full flex items-center justify-between p-4 text-left font-semibold text-foreground hover:bg-white/5 transition-colors focus:outline-none"
        >
          <span className="flex flex-col items-start gap-1">
            <span className="flex items-center gap-2">
  <User className="w-5 h-5 text-gold" />
  <span className="text-lg">{username}</span>
  <span className="bg-gold/10 text-gold text-[10px] font-sans font-bold px-2 py-0.5 rounded-full border border-gold/20 uppercase tracking-wider">
    {getShortId(userOrders[0]?.user_id || "")}
  </span>
</span>
            <span className="text-xs text-muted-foreground ml-7">{userOrders[0]?.profiles?.contact || "Контакт не указан"}
            </span>
          </span>

          <span className="text-xs text-muted-foreground font-normal bg-white/5 px-2 py-0.5 rounded-full">
            {userOrders.length} заказ(ов)
          </span>
          <ChevronDown className={`w-5 h-5 text-gold shrink-0 transition-transform duration-300 ${openUsers[username] ? "rotate-180" : ""}`} />
        </button>

        <div className={`grid transition-all duration-300 ease-in-out ${openUsers[username] ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
          <div className="overflow-hidden">
            <div className="p-3 pt-0 space-y-3 border-t border-border/50">
              {userOrders.map((order) => (
                <div key={order.id} className="bg-background/40 border border-border/50 rounded-xl p-4 mt-3 flex flex-col md:flex-row gap-6">
                  <div className="w-full md:w-48 flex flex-wrap gap-2 shrink-0">
                    {order.image_urls && order.image_urls.length > 0 ? (
                      order.image_urls.map((url, idx) => (
                        <div
                          key={idx}
                          onClick={() => setSelectedImage(url)}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-border/50 cursor-pointer group relative"
                        >
                          <img src={url} alt="Скриншот" className="w-full h-full object-cover group-hover:scale-110 transition-transform" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                            <Search className="w-5 h-5 text-white" />
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="w-24 h-24 rounded-xl border border-dashed border-border flex items-center justify-center bg-background/50">
                        <Package className="w-6 h-6 text-muted-foreground/50" />
                      </div>
                    )}
                  </div>

                  {/* ВОТ ЗДЕСЬ ДОБАВЛЕН min-w-0 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleString("ru-RU")}
                      </span>
                    </div>

                    {/* ВОТ ЗДЕСЬ ЗАМЕНА ССЫЛКИ НА СВОРАЧИВАЕМЫЙ КОМПОНЕНТ */}
                    <UrlCollapse url={order.product_link} />

                    <p className="text-sm text-foreground whitespace-pre-wrap">{order.description}</p>

                    <div className="flex gap-2 mt-4">
                      <Button onClick={() => { setUploadingPhotoId(order.id); fileInputRef.current?.click(); }} variant="outline" size="sm" className="text-xs gap-1 h-8">
                        <ImagePlus className="w-3 h-3" /> {uploadingPhotoId === order.id ? "Загрузка..." : "Фотоотчет"}
                      </Button>
                      <Button onClick={() => openHistory(order.id)} variant="outline" size="sm" className="text-xs gap-1 h-8">
                        <Clock className="w-3 h-3" /> История
                      </Button>
                    </div>

                  {(orderPhotos[order.id] || []).length > 0 && (
                    <div className="mt-4 w-full">
                      <span className="text-[11px] font-medium text-muted-foreground block mb-2">Загруженные фотоотчеты:</span>
                      <div className="flex flex-wrap gap-2">
                        {(orderPhotos[order.id] || []).map((url, idx) => (
                          <div key={idx} className="relative group rounded-lg overflow-hidden border border-border/50 w-16 h-16">
                            <img src={url}
                              alt="Фотоотчет"
                              className="w-full h-full object-cover cursor-pointer"
                              onClick={() => setSelectedImage(url)}
                            />
                            <button
                              onClick={() => handleDeleteReportPhoto(order.id, url)}
                              className="absolute top-1 right-1 bg-red-500/80 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                              title="Удалить фото"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
</div>

                  <div className="w-full md:w-56 shrink-0 flex flex-col justify-center border-t md:border-t-0 md:border-l border-border/50 pt-4 md:pt-0 md:pl-6">
                    <label className="text-xs font-medium text-muted-foreground mb-2">Статус заказа</label>
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-sm font-medium focus:outline-none transition-colors appearance-none cursor-pointer ${
                        order.status === 'Новый' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                        order.status === 'Доставлен' ? 'bg-green-500/10 text-green-500 border-green-500/30' :
                        'bg-gold/10 text-gold border-gold/30'
                      }`}
                    >
                      {STATUSES.map(status => (
                        <option key={status} value={status} className="bg-background text-foreground">
                          {status}
                        </option>
                      ))}
                    </select>

                    <div className="mt-4">
                      <label className="text-xs font-medium text-muted-foreground mb-2 block">Трек-номер</label>
                      <input
                        type="text"
                        defaultValue={order.track_number || ""}
                        onBlur={async (e) => {
                          const val = e.target.value.trim();
                          if (val !== (order.track_number || "")) {
                            const { error } = await supabase.from("orders").update({ track_number: val }).eq("id", order.id);
                            if (error) {
                              toast.error("Ошибка сохранения трека");
                            } else {
                              toast.success("Трек-номер сохранен");
                              setOrders(prev => prev.map(o => o.id === order.id ? { ...o, track_number: val } : o));
                            }
                          }
                        }}
                        className="w-full rounded-xl border border-border bg-background/50 px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none"
                        placeholder="Например: RT123456789CN"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ))}
  </div>

  {selectedOrderHistory && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setSelectedOrderHistory(null)}>
      <div className="bg-background border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" onClick={() => setSelectedOrderHistory(null)}>
          <X className="w-5 h-5" />
        </button><h3 className="text-xl font-semibold mb-4 text-foreground">История статусов</h3>
        <div className="space-y-4">
          {selectedOrderHistory.statuses.length === 0 ? (
            <p className="text-sm text-muted-foreground">История пока пуста.</p>
          ) : (
            selectedOrderHistory.statuses.map((s, i) => (
  <div key={s.id} className="flex gap-3 items-start justify-between">
    <div className="flex gap-3 items-start">
      <div className="w-2 h-2 mt-1.5 rounded-full bg-gold shrink-0"></div>
      <div>
        <p className="text-sm font-medium text-foreground">{s.status}</p>
        <p className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleString("ru-RU")}</p>
      </div>
    </div>
    <button
      onClick={() => handleDeleteHistoryStatus(s.id)}
      className="text-muted-foreground hover:text-red-500 transition-colors p-1"
      title="Удалить из истории"
    >
      <X className="w-4 h-4" />
    </button>
  </div>
))
          )}
        </div>
      </div>
    </div>
  )}

  {selectedImage && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setSelectedImage(null)}>
      <button className="absolute top-6 right-6 text-white hover:text-gold bg-black/50 p-2 rounded-full z-50" onClick={() => setSelectedImage(null)}>✕</button>
      <img src={selectedImage} alt="Просмотр" className="max-w-full max-h-[90vh] object-contain rounded-xl" onClick={(e) => e.stopPropagation()} />
    </div>
  )}
</div>
);
}