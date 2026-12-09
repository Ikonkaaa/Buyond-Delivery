import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft, Package, Search, User, ShieldAlert, ChevronDown, Calendar } from "lucide-react";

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
profiles?: { username: string };
};

type Profile = {
id: string;
username: string;
};

const STATUSES = ["Новый", "Выкуплен", "На складе в Китае", "В пути", "Доставлен"];

function AdminPage() {
const [orders, setOrders] = useState<Order[]>([]);
const [loading, setLoading] = useState(true);
const [isAdmin, setIsAdmin] = useState(false);
const [selectedImage, setSelectedImage] = useState<string | null>(null);
const [openUsers, setOpenUsers] = useState<Record<string, boolean>>({});
const navigate = useNavigate();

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

  // 1. Загружаем ВСЕ заказы
  const { data: ordersData, error: ordersError } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (ordersError) {
    console.error("Ошибка загрузки заказов:", ordersError);
    toast.error("Ошибка загрузки заказов", { description: ordersError.message });
    setLoading(false);
    return;
  }

  // 2. Загружаем ВСЕ профили (чтобы взять логины)
  const { data: profilesData, error: profilesError } = await supabase
    .from("profiles")
    .select("id, username");

  if (profilesError) {
    console.error("Ошибка загрузки профилей:", profilesError);
  }

  // 3. Объединяем их вручную в коде
  const profilesMap = new Map<string, string>();
  if (profilesData) {
    profilesData.forEach((p: Profile) => profilesMap.set(p.id, p.username));
  }

  const mergedOrders = (ordersData || []).map((order: Order) => ({
    ...order,
    profiles: { username: profilesMap.get(order.user_id) || "Неизвестный" }
  }));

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
  window.location.reload();
} else {
  toast.success(`Статус изменен на "${newStatus}"`);
}
};

const toggleUser = (username: string) => {
setOpenUsers(prev => ({ ...prev, [username]: !prev[username] }));
};

if (loading) {
return <div className="flex h-screen items-center justify-center text-foreground text-xl">Загрузка...</div>;
}

if (!isAdmin) {
return (
<div className="flex h-[calc(100vh-80px)] flex-col items-center justify-center text-center px-4">
<ShieldAlert className="w-20 h-20 text-red-500 mb-4" />
<h1 className="text-3xl font-bold text-foreground mb-2">Доступ запрещен</h1>
<p className="text-muted-foreground mb-6">У вас нет прав администратора.</p>
<Button onClick={() => navigate({ to: "/dashboard" })}>Вернуться в кабинет</Button>
</div>
);
}

// ГРУППИРОВКА ЗАКАЗОВ ПО ПОЛЬЗОВАТЕЛЯМ
const groupedByUser = orders.reduce((acc, order) => {
const uname = order.profiles?.username || "Неизвестный";
if (!acc[uname]) acc[uname] = [];
acc[uname].push(order);
return acc;
}, {} as Record<string, Order[]>);

return (
<div className="container mx-auto px-4 sm:px-6 py-8 max-w-6xl">

  {/* Шапка админки */}<div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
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

  {/* Статистика */}
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
    <div className="bg-glass border border-border rounded-2xl p-4">
      <p className="text-xs text-muted-foreground mb-1">Всего заказов</p>
      <p className="text-2xl font-bold text-foreground">{orders.length}</p>
    </div>
    <div className="bg-glass border border-border rounded-2xl p-4">
      <p className="text-xs text-muted-foreground mb-1">Новые</p>
      <p className="text-2xl font-bold text-blue-400">{orders.filter(o => o.status === 'Новый').length}</p>
    </div>
    <div className="bg-glass border border-border rounded-2xl p-4">
      <p className="text-xs text-muted-foreground mb-1">В работе</p>
      <p className="text-2xl font-bold text-gold">{orders.filter(o => o.status !== 'Доставлен' && o.status !== 'Новый').length}</p>
    </div>
    <div className="bg-glass border border-border rounded-2xl p-4">
      <p className="text-xs text-muted-foreground mb-1">Доставлено</p>
      <p className="text-2xl font-bold text-green-500">{orders.filter(o => o.status === 'Доставлен').length}</p>
    </div>
  </div>

  {/* СПИСОК ПОЛЬЗОВАТЕЛЕЙ */}
  <div className="space-y-4">
    {Object.entries(groupedByUser).map(([username, userOrders]) => (
      <div key={username} className="rounded-2xl border border-border bg-glass overflow-hidden transition-all duration-300">
        
        <button
          onClick={() => toggleUser(username)}
          className="w-full flex items-center justify-between p-4 text-left font-semibold text-foreground hover:bg-white/5 transition-colors focus:outline-none"
        >
          <span className="flex items-center gap-2">
            <User className="w-5 h-5 text-gold" />
            <span className="text-lg">{username}</span>
            <span className="text-xs text-muted-foreground font-normal bg-white/5 px-2 py-0.5 rounded-full">
              {userOrders.length} заказ(ов)
            </span>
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
                          <img src={url} alt="Скриншот" className="w-full h-full object-cover group-hover:scale-110 transition-transform" /><div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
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

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(order.created_at).toLocaleString("ru-RU")}
                      </span>
                    </div>
                    
                    <a href={order.product_link} target="_blank" rel="noreferrer" className="text-gold hover:underline text-sm block truncate mb-2 bg-gold/5 border border-gold/20 rounded-md px-2 py-1 w-fit max-w-full">
                      {order.product_link}
                    </a>
                    <p className="text-sm text-foreground whitespace-pre-wrap">{order.description}</p>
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
                  </div>
                </div>
              ))}

            </div>
          </div>
        </div>
      </div>
    ))}
  </div>

  {/* МОДАЛЬНОЕ ОКНО ДЛЯ ПРОСМОТРА ФОТО */}
  {selectedImage && (
    <div 
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setSelectedImage(null)}
    >
      <button 
        className="absolute top-6 right-6 text-white hover:text-gold bg-black/50 hover:bg-white/10 p-2 rounded-full transition-colors z-50"
        onClick={() => setSelectedImage(null)}
      >
        ✕
      </button>
      <img 
        src={selectedImage} 
        alt="Просмотр" 
        className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  )}
</div>
);
}