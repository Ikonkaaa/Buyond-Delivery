import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import confetti from 'canvas-confetti';
import { Camera, User, LogOut, Trash2, Package, Info, HelpCircle, MessageCircle, Download, Search, ClipboardList, Wallet, Truck, ImagePlus, ChevronDown, Calendar, X, Edit, LayoutDashboard, Clock, CheckCircle2} from "lucide-react";

export const Route = createFileRoute("/dashboard")({
component: DashboardPage,
});

type Order = {
id: string;
product_link: string;
description: string;
status: string;
created_at: string;
image_url: string | null;
image_urls: string[] | null;
hasPhotos?: boolean;
};

function DashboardPage() {
const [username, setUsername] = useState<string>("");
const [userId, setUserId] = useState<string>("");
const [shortId, setShortId] = useState<string>("");
const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
const [searchQuery, setSearchQuery] = useState("");
const [statusFilter, setStatusFilter] = useState("Все");
const [loading, setLoading] = useState(true);
const [uploadingAvatar, setUploadingAvatar] = useState(false);
const [activeTab, setActiveTab] = useState("orders");
const [openFaq, setOpenFaq] = useState<number | null>(null);
const [openDays, setOpenDays] = useState<Record<string, boolean>>({});

// НОВЫЕ СТЕЙТЫ ДЛЯ ИСТОРИИ И ФОТО
  const [selectedHistoryOrder, setSelectedHistoryOrder] = useState<Order | null>(null);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [selectedReportOrder, setSelectedReportOrder] = useState<Order | null>(null);
  const [reportPhotos, setReportPhotos] = useState<string[]>([]);

// Стейты для формы заказа
const [productLink, setProductLink] = useState("");
const [description, setDescription] = useState("");
const [files, setFiles] = useState<File[]>([]);
const [existingImages, setExistingImages] = useState<string[]>([]); // Старые фото при редактировании
const [isSubmitting, setIsSubmitting] = useState(false);

// НОВОЕ: Загрузка черновика при открытии
  useEffect(() => {
    const savedDraft = localStorage.getItem("orderDraft");
    if (savedDraft) {
      try {
        const { link, desc } = JSON.parse(savedDraft);
        if (link) setProductLink(link);
        if (desc) setDescription(desc);
      } catch (e) {
        console.error("Ошибка загрузки черновика", e);
      }
    }
  }, []); // Срабатывает ОДИН раз при загрузке страницы

  // НОВОЕ: Сохранение черновика при вводе (с защитой от затирания)
  useEffect(() => {
    // Сохраняем только если есть хоть какой-то текст, чтобы не затереть при пустой форме
    if (productLink || description) {
      const draft = { link: productLink, desc: description };
      localStorage.setItem("orderDraft", JSON.stringify(draft));
    }
  }, [productLink, description]);

// Стейт для режима редактирования (хранит ID заказа, если мы его редактируем)
const [editingOrderId, setEditingOrderId] = useState<string | null>(null);

const [orders, setOrders] = useState<Order[]>([]);
const [selectedImage, setSelectedImage] = useState<string | null>(null);

const avatarInputRef = useRef<HTMLInputElement>(null);
const navigate = useNavigate();

useEffect(() => {
const checkUserAndFetchData = async () => {
const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    navigate({ to: "/" });
    return;
  }
  
  setUsername((user.user_metadata as any)?.username || "Друг");
  setUserId(user.id);
  setAvatarUrl((user.user_metadata as any)?.avatar_url || null);
  
  let hash = 0;
  for (let i = 0; i < user.id.length; i++) {
    hash = user.id.charCodeAt(i) + ((hash << 5) - hash);
  }
  setShortId(`BYD-${Math.abs(hash % 9000) + 1000}`);
  
  const { data: ordersData, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  // НОВОЕ: Загружаем фотоотчеты, чтобы знать, где они есть
  const { data: allPhotos } = await supabase.from("order_photos").select("order_id");
  const ordersWithPhotos = new Set(allPhotos?.map(p => p.order_id));

  if (!error && ordersData) {
    const ordersWithStatus = ordersData.map(order => ({
          ...order,
          hasPhotos: ordersWithPhotos.has(order.id)
        })) as Order[];
        setOrders(ordersWithStatus);
  }
  
  setLoading(false);
};

checkUserAndFetchData();
}, [navigate]);

const handleLogout = async () => {
await supabase.auth.signOut();
navigate({ to: "/" });
};

// НОВОЕ: Подписка на изменения в реальном времени
useEffect(() => {
if (!userId) return; // Ждем, пока загрузится ID пользователя

const channel = supabase
  .channel('realtime-orders')
  .on(
    'postgres_changes',
    {
      event: 'UPDATE',
      schema: 'public',
      table: 'orders',
      filter: `user_id=eq.${userId}`,
    },
    (payload) => {
const updatedOrder = payload.new as Order;

      setOrders((prevOrders) => 
        prevOrders.map((order) => 
          order.id === updatedOrder.id ? { ...order, ...updatedOrder } : order
        )
      );
      
      // НОВОЕ: Конфетти, если заказ доставлен
      if (updatedOrder.status === "Доставлен") {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#FFD700', '#FFFFFF'] // Наши фирменные цвета (золото и белый)
        });
      }

      toast.success(`Статус заказа обновлен: ${updatedOrder.status}`);
    }
  )
  .subscribe();

return () => {
  supabase.removeChannel(channel);
};
}, [userId]);

// Загрузка истории для клиента
  const fetchHistory = async (orderId: string, order: Order) => {
    const { data } = await supabase.from("order_statuses").select("*").eq("order_id", orderId).order("created_at", { ascending: true });
    setHistoryData(data || []);
    setSelectedHistoryOrder(order);
  };

  // Загрузка фотоотчета для клиента
  const fetchReport = async (orderId: string, order: Order) => {
    const { data } = await supabase.from("order_photos").select("image_url").eq("order_id", orderId);
    setReportPhotos(data?.map(p => p.image_url) || []);
    setSelectedReportOrder(order);
  };

const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
const file = e.target.files?.[0];
if (!file) return;
setUploadingAvatar(true);
const fileExt = file.name.split('.').pop();
const fileName = `${userId}-${Date.now()}.${fileExt}`;

const { error: uploadError } = await supabase.storage.from('avatars').upload(fileName, file);

if (uploadError) {
  toast.error("Ошибка загрузки аватара", { description: uploadError.message });
  setUploadingAvatar(false);
  return;
}

const { data: publicUrlData } = supabase.storage.from('avatars').getPublicUrl(fileName);
const newAvatarUrl = publicUrlData.publicUrl;

const { error: updateError } = await supabase.auth.updateUser({
  data: { avatar_url: newAvatarUrl }
});

if (updateError) {
  toast.error("Ошибка обновления профиля", { description: updateError.message });
} else {
  setAvatarUrl(newAvatarUrl);
  toast.success("Аватар обновлен!");
}
setUploadingAvatar(false);
};

const handleRemoveAvatar = async (e: React.MouseEvent) => {
e.stopPropagation();
setUploadingAvatar(true);
try {
const { error } = await supabase.auth.updateUser({ data: { avatar_url: null } });
if (error) throw error;
setAvatarUrl(null);
toast.success("Аватар удален");
} catch (error: any) {
toast.error("Ошибка", { description: error.message });
} finally {
setUploadingAvatar(false);
}
};

const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
if (e.target.files) {
const newFiles = Array.from(e.target.files);
setFiles((prev) => [...prev, ...newFiles]);
}
};

const removeFile = (indexToRemove: number) => {
setFiles((prev) => prev.filter((_, index) => index !== indexToRemove));
};

// СБРОС ФОРМЫ (после создания или отмены редактирования)
const resetForm = () => {
setProductLink("");
setDescription("");
setFiles([]);
setExistingImages([]);
setEditingOrderId(null);
localStorage.removeItem("orderDraft");
};

// НАЖАТИЕ НА "РЕДАКТИРОВАТЬ"
const handleEditClick = (order: Order) => {
setEditingOrderId(order.id);
setProductLink(order.product_link);
setDescription(order.description);

// Подгружаем старые картинки (совместимость со старой версией image_url)
const currentImages = order.image_urls && order.image_urls.length > 0 
  ? order.image_urls 
  : (order.image_url ? [order.image_url] : []);

setExistingImages(currentImages);
setFiles([]);
window.scrollTo({ top: 0, behavior: "smooth" }); // Прокрутка наверх к форме
};

// УДАЛЕНИЕ ЗАКАЗА
const handleDeleteOrder = async (orderId: string) => {
if (!window.confirm("Вы уверены, что хотите удалить этот заказ? Это действие нельзя отменить.")) return;

try {
  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) throw new Error(error.message);
  
  toast.success("Заказ удален");
  setOrders(prev => prev.filter(o => o.id !== orderId));
} catch (err: any) {
  toast.error("Ошибка при удалении", { description: err.message });
}
};

// СОЗДАНИЕ ИЛИ ОБНОВЛЕНИЕ ЗАКАЗА
const handleSubmitOrder = async (e: React.FormEvent) => {
e.preventDefault();
setIsSubmitting(true);

try {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Пользователь не найден");

  const currentUserId = user.id;
  const newUploadedUrls: string[] = [];

  // Загружаем новые файлы (если есть)
  if (files.length > 0) {
    for (const file of files) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${currentUserId}-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage.from('screenshots').upload(fileName, file);
      if (uploadError) throw new Error(`Ошибка загрузки фото: ${uploadError.message}`);
      
      const { data: publicUrlData } = supabase.storage.from('screenshots').getPublicUrl(fileName);
      newUploadedUrls.push(publicUrlData.publicUrl);
    }
  }

  // Итоговый массив картинок (старые + новые)
  const finalImageUrls = [...existingImages, ...newUploadedUrls];

  if (editingOrderId) {
    // РЕЖИМ РЕДАКТИРОВАНИЯ: Обновляем заказ
    const { data, error } = await supabase
      .from("orders")
      .update({ 
        product_link: productLink, 
        description, 
        image_urls: finalImageUrls 
      })
      .eq("id", editingOrderId)
      .select();

    if (error) throw new Error(error.message);

    toast.success("Заказ обновлен!");
    
    if (data && data.length > 0) {
      setOrders(orders.map(o => o.id === editingOrderId ? data[0] : o));
    }
    resetForm();

  } else {
    // РЕЖИМ СОЗДАНИЯ: Вставляем новый заказ
    const { data, error } = await supabase
      .from("orders")
      .insert([{ 
        user_id: currentUserId, 
        product_link: productLink, 
        description, 
        status: "Новый", 
        image_urls: finalImageUrls 
      }])
      .select();

    if (error) throw new Error(error.message);

    toast.success("Заказ создан!");

    if (data && data.length > 0) {
      const newOrder = data[0];
      setOrders([newOrder, ...orders]); 

      const newDate = new Date(newOrder.created_at).toLocaleDateString("ru-RU", {
        day: 'numeric', month: 'long', year: 'numeric'
      });
      setOpenDays(prev => ({ ...prev, [newDate]: true }));
    }
    resetForm();
  }

} catch (err: any) {
  console.error(err);
  toast.error("Ошибка", { description: err.message });
} finally {
  setIsSubmitting(false);
}
};

if (loading) {
return (
<div className="container mx-auto px-6 py-8 max-w-5xl animate-pulse">
{/* Заглушка для шапки профиля */}
<div className="relative mb-6 rounded-3xl border border-border bg-glass p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 h-40 sm:h-32">
<div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-border shrink-0"></div>
<div className="flex-1 flex flex-col sm:flex-row items-center justify-between w-full">
<div className="flex flex-col items-center sm:items-start">
<div className="h-7 w-32 bg-border rounded mb-2"></div>
<div className="h-3 w-20 bg-border rounded mb-3"></div>
<div className="h-8 w-36 bg-border rounded-full"></div>
</div>
<div className="flex gap-4 mt-4 sm:mt-0">
<div className="h-14 w-24 bg-border rounded-xl"></div>
<div className="h-14 w-24 bg-border rounded-xl"></div>
</div>
</div>
</div>

    {/* Заглушка для вкладок (Мои заказы, FAQ и т.д.) */}
    <div className="mb-6 flex rounded-2xl border border-border bg-glass p-1.5 h-12">
      <div className="flex-1 bg-border rounded-xl mx-1"></div>
      <div className="flex-1 bg-border rounded-xl mx-1"></div>
      <div className="flex-1 bg-border rounded-xl mx-1"></div>
      <div className="flex-1 bg-border rounded-xl mx-1"></div>
    </div>

    {/* Заглушка для контента (форма + история) */}
    <div className="grid gap-6 md:grid-cols-3">
      {/* Левая колонка (форма) */}
      <div className="md:col-span-1 h-64 bg-border/50 rounded-3xl"></div>
      {/* Правая колонка (история) */}
      <div className="md:col-span-2 space-y-4">
        <div className="h-10 w-48 bg-border rounded mb-4"></div>
        {[1, 2].map((i) => (
          <div key={i} className="h-32 bg-border/50 rounded-2xl"></div>
        ))}
      </div>
    </div>
  </div>
);
}

const tabs = [
{ id: "orders", label: "Мои заказы", icon: Package },
{ id: "how-to", label: "Как заказать", icon: Info },
{ id: "faq", label: "FAQ", icon: HelpCircle },
{ id: "support", label: "Поддержка", icon: MessageCircle },
];

// Фильтруем заказы
  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          order.product_link.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "Все" || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

const groupedOrders = filteredOrders.reduce((acc, order) => {
const date = new Date(order.created_at).toLocaleDateString("ru-RU", {
day: 'numeric', month: 'long', year: 'numeric'
});
if (!acc[date]) acc[date] = [];
acc[date].push(order);
return acc;
}, {} as Record<string, Order[]>);

const toggleDay = (date: string) => {
setOpenDays(prev => ({ ...prev, [date]: !prev[date] }));
};

return (
<div className="container mx-auto px-6 py-8 max-w-5xl">

{/* ПРОФИЛЬ */}
<div className="relative mb-6 rounded-3xl border border-border bg-gradient-to-br from-white/[0.05] to-transparent shadow-xl backdrop-blur-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 overflow-hidden">

    {/* ДЕКОРАТИВНЫЙ ФОН (Логистика и Доставка) */}
<div className="absolute inset-0 z-0 pointer-events-none overflow-hidden rounded-3xl">

      {/* ======================================================== */}
      {/* ВЕРСИЯ ДЛЯ КОМПЬЮТЕРА (Отображается на экранах sm и больше) */}
      {/* ======================================================== */}
      <div className="hidden sm:block absolute inset-0 w-full h-full">
        
        {/* ФОНОВЫЕ ИЕРОГЛИФЫ */}
        <div className="absolute top-4 left-6 text-6xl font-bold text-white/[0.03] font-sans select-none">淘宝</div>
        <div className="absolute bottom-4 right-6 text-7xl font-bold text-white/[0.03] font-sans select-none">中国</div>
        <div className="absolute top-1/3 left-10 text-4xl font-bold text-white/[0.02] font-sans select-none">快递</div>
        <div className="absolute bottom-1/3 right-12 text-5xl font-bold text-white/[0.02] font-sans select-none">包裹</div>

        {/* ЦЕНТРАЛЬНАЯ ПЛАНЕТА (КИТАЙ) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-gold/10 bg-gold/[0.02] shadow-[inset_0_0_60px_rgba(212,175,55,0.05)] flex items-center justify-center">
          {/* Иероглифы внутри планеты */}
          <div className="text-[80px] font-bold text-gold/[0.08] font-sans select-none leading-none">中国</div>
          {/* Сетка планеты (для объема) */}
          <div className="absolute inset-0 rounded-full border border-gold/5 scale-75"></div>
          <div className="absolute inset-0 rounded-full border border-gold/5 scale-50"></div>
          
          {/* ВРАЩАЮЩИЙСЯ САМОЛЕТИК ВОКРУГ ПЛАНЕТЫ */}
          <div className="absolute inset-[-20px] rounded-full border border-dashed border-gold/15 animate-[spin_15s_linear_infinite]">
             {/* Самолетик на орбите */}
             <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background rounded-full p-1 border border-gold/30">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5 text-gold/80 rotate-45"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
             </div>
          </div>
        </div>

        {/* ДОРОГИ И ГРУЗОВИКИ (Анимированные SVG) */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
          <defs>
            {/* Пути дорог, исходящие из центра (400, 100) к краям */}
            <path id="road-left" d="M 400 100 Q 200 50 0 80" fill="none" />
            <path id="road-right" d="M 400 100 Q 600 50 800 80" fill="none" />
            <path id="road-bottom-left" d="M 400 100 Q 200 150 0 180" fill="none" />
            <path id="road-bottom-right" d="M 400 100 Q 600 150 800 180" fill="none" />
            <path id="road-top-right" d="M 400 100 Q 600 20 800 20" fill="none" />
          </defs>

          {/* Визуализация дорог (пунктир) */}
          <use href="#road-left" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
          <use href="#road-right" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
          <use href="#road-bottom-left" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
          <use href="#road-bottom-right" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
          <use href="#road-top-right" stroke="rgba(255,255,255,0.08)" strokeWidth="1.5" strokeDasharray="4 6" />

{/* ГРУЗОВИК 1 (слева) */}
        <g transform="translate(80, 120) scale(0.5)" fill="currentColor" opacity="0.8">
          <rect x="0" y="10" width="40" height="20" rx="2" />
          <rect x="40" y="15" width="15" height="15" rx="2" />
          <circle cx="10" cy="32" r="6" />
          <circle cx="45" cy="32" r="6" />
        </g>

        {/* ГРУЗОВИК 2 (справа) */}
        <g transform="translate(650, 140) scale(0.4)" fill="currentColor" opacity="0.7">
          <rect x="0" y="10" width="40" height="20" rx="2" />
          <rect x="40" y="15" width="15" height="15" rx="2" />
          <circle cx="10" cy="32" r="6" />
          <circle cx="45" cy="32" r="6" />
        </g>

        </svg>

        {/* Дополнительные летающие самолеты */}
        <svg className="absolute top-10 left-20 w-6 h-6 text-white/10 rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
        <svg className="absolute bottom-12 right-24 w-8 h-8 text-white/10 -rotate-45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>

        {/* Посылки в углах */}
        <svg className="absolute top-8 right-12 w-8 h-8 text-white/10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
        <svg className="absolute bottom-6 left-16 w-10 h-10 text-white/10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>

      </div>

      {/* ======================================================== */}
      {/* ВЕРСИЯ ДЛЯ ТЕЛЕФОНА (Отображается только на мобильных) */}
      {/* ======================================================== */}
      <div className="block sm:hidden absolute inset-0 w-full h-full">
         {/* Иероглифы */}
         <div className="absolute top-6 left-4 text-4xl font-bold text-white/[0.04] font-sans select-none">淘宝</div>
         <div className="absolute bottom-8 right-4 text-5xl font-bold text-white/[0.04] font-sans select-none">中国</div>

         {/* Дороги (сверху вниз) */}
         <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 400" preserveAspectRatio="none">
           <defs>
             <path id="mob-road-left" d="M 50 -20 Q 20 200 80 450" fill="none" />
             <path id="mob-road-right" d="M 350 -20 Q 380 200 320 450" fill="none" />
           </defs>
           <use href="#mob-road-left" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
           <use href="#mob-road-right" stroke="rgba(255,255,255,0.08)" strokeWidth="2" strokeDasharray="6 6" />
           
           {/* Грузовик на телефоне */}
           <g>
             <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-white/20" x="-10" y="-10">
                <path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm12 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM17 12V9.5h2.5l1.96 2.5H17z"/>
             </svg>
             <animateMotion dur="12s" repeatCount="indefinite" rotate="auto">
               <mpath href="#mob-road-left" />
             </animateMotion>
           </g>
         </svg>

         {/* Самолетики на телефоне */}
         <svg className="absolute top-[20%] right-[10%] w-6 h-6 text-white/15 rotate-45" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
         <svg className="absolute bottom-[30%] left-[15%] w-5 h-5 text-white/10 -rotate-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
         
         {/* Подарки/посылки на телефоне */}
         <svg className="absolute top-[40%] left-[5%] w-6 h-6 text-white/10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
         <svg className="absolute bottom-[15%] right-[20%] w-7 h-7 text-white/10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
      </div>

 {/* 4. САМОЛЕТИКИ (Летят по дуге) */}
      {/* Самолет 1 (ПК) */}
      <div className="hidden sm:block absolute top-[15%] right-[20%] text-white/20 -rotate-12">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      {/* Самолет 2 (Телефон - справа) */}
      <div className="block sm:hidden absolute top-[30%] right-[10%] text-white/20 rotate-12">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>
      {/* Самолет 3 (Телефон - слева) */}
      <div className="block sm:hidden absolute bottom-[20%] left-[5%] text-white/20 -rotate-45">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </div>

   {/* 5. ГРУЗОВИКИ */}
      {/* Грузовик 1 (ПК - слева) */}
      <div className="hidden sm:block absolute bottom-[20%] left-[30%] text-white/20">
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm12 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM17 12V9.5h2.5l1.96 2.5H17z"/></svg>
      </div>
      {/* Грузовик 2 (Телефон - слева) */}
      <div className="block sm:hidden absolute bottom-[40%] left-[15%] text-white/20">
        <svg viewBox="0 0 20 20" fill="currentColor" className="w-6 h-6"><path d="M20 8h-3V4H3c-1.1 0-2 .9-2 2v11h2c0 1.66 1.34 3 3 3s3-1.34 3-3h6c0 1.66 1.34 3 3 3s3-1.34 3-3h2v-5l-3-4zM6 18.5c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm12 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM17 12V9.5h2.5l1.96 2.5H17z"/></svg>
      </div>

 {/* 6. ПОСЫЛКИ / ПОДАРКИ */}
      {/* Посылка 1 (ПК - справа) */}
      <div className="hidden sm:block absolute bottom-[10%] right-[15%] text-white/20">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-7 h-7"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
      </div>
      {/* Подарок (Телефон - сверху) */}
      <div className="block sm:hidden absolute top-[10%] left-[15%] text-white/20">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>
      </div>

    </div>

    {/* Кнопка выйти */}
    <Button onClick={handleLogout} variant="ghost" size="icon" title="Выйти" className="absolute top-3 right-3 rounded-full border border-white/10 bg-black/20 text-muted-foreground backdrop-blur-md transition-colors hover:bg-gold/10 hover:border-gold/50 hover:text-gold h-8 w-8 z-20">
      <LogOut className="w-4 h-4" />
    </Button>

    {/* Аватарка (добавили свечение) */}
    <div className="relative group shrink-0 mt-2 sm:mt-0">
      <div className="absolute inset-0 bg-gold/20 blur-xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-secondary flex items-center justify-center overflow-hidden border-2 border-gold/30 transition-all hover:border-gold/60 z-10">
        {avatarUrl ? <img src={avatarUrl} alt="Аватар" className="w-full h-full object-cover" /> : <User className="w-8 h-8 text-muted-foreground" />}
        
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-2 gap-2 z-10 rounded-2xl">
          <button onClick={() => avatarInputRef.current?.click()} className="p-1.5 bg-white/20 hover:bg-gold text-white hover:text-black rounded-full transition-colors" title="Изменить"><Camera className="w-3.5 h-3.5" /></button>
          {avatarUrl && <button onClick={handleRemoveAvatar} className="p-1.5 bg-white/20 hover:bg-red-500 text-white rounded-full transition-colors" title="Удалить"><Trash2 className="w-3.5 h-3.5" /></button>}
        </div>
      </div>
      <input type="file" accept="image/*" ref={avatarInputRef} onChange={handleAvatarUpload} className="hidden" />
    </div>

    {/* Информация и Статистика */}
    <div className="flex-1 flex flex-col sm:flex-row items-center sm:items-stretch justify-between w-full z-10 gap-6">
      
      <div className="flex flex-col justify-center text-center sm:text-left">
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-foreground mb-1 flex items-center justify-center sm:justify-start gap-2">
              {username}
              
              {/* ПЛАШКА БАЙЕРА (только для логина nikon) */}
              {username === 'nikon' && (
                <span className="bg-gold/10 text-gold text-[10px] font-sans font-bold px-2 py-0.5 rounded-full border border-gold/20 uppercase tracking-wider">
                  Байер
                </span>
              )}
            </h1>
            
            <p className="text-[12px] text-muted-foreground font-mono mb-3">
              ID: <span className="text-gold font-semibold">{shortId}</span>
            </p>
            
            {/* ... выше идет вывод имени и ID ... */}

        {/* Если это АДМИН (nikon) - показываем Панель управления */}
        {username === 'nikon' && (
          <Link to="/admin">
            <Button className="rounded-full bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 hover:text-red-300 gap-2 h-8 text-xs px-4">
              <LayoutDashboard className="w-3.5 h-3.5" />
              Панель управления
            </Button>
          </Link>
        )}

          </div>


      {/* Блок статистики */}
      <div className="flex items-center gap-3 sm:gap-4 mt-2 sm:mt-0 bg-background/40 border border-border/50 rounded-2xl p-3 sm:p-4 w-full sm:w-auto justify-center">
        <div className="text-center px-2 sm:px-4">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Всего</p>
          <p className="text-xl font-bold text-foreground">{orders.length}</p>
        </div>
        <div className="w-px h-8 bg-border"></div>
        <div className="text-center px-2 sm:px-4">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Доставлено</p>
          <p className="text-xl font-bold text-green-500">
{orders.filter(o => o.status === 'Доставлен').length}          </p>
        </div>
      </div>

    </div>
  </div>

  {/* ТАБЫ */}
  <div className="mb-6 flex overflow-x-auto rounded-2xl border border-border bg-glass p-1.5 backdrop-blur-xl">
    {tabs.map((tab) => {
      const Icon = tab.icon;
      const isActive = activeTab === tab.id;
      return (
        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex-1 flex items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-sm font-medium transition-all ${isActive ? "bg-gold/15 text-gold shadow-sm" : "text-muted-foreground hover:bg-white/5 hover:text-foreground"}`}>
          <Icon className="w-4 h-4" /> {tab.label}
        </button>
      );
    })}
  </div>
  
  {/* НОВОЕ: Панель поиска и фильтров */}
{activeTab === "orders" && (
<div className="hidden md:flex mb-6 flex flex-col sm:flex-row gap-3">
{/* Поле поиска */}
<div className="relative flex-1">
<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
<input
type="text"
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
placeholder="Поиск по названию или ссылке..."
className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background/50 text-sm text-foreground focus:border-gold focus:outline-none"
/>
</div>

      {/* Выпадающий список статусов */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="hidden md:flex rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none cursor-pointer"
      >
        <option value="Все">Все статусы</option>
        <option value="Новый">Новые</option>
        <option value="Выкуплен">Выкупленные</option>
        <option value="На складе в Китае">На складе</option>
        <option value="В пути">В пути</option>
        <option value="Доставлен">Доставленные</option>
      </select>
    </div>
  )}
  
  {/* 1. МОИ ЗАКАЗЫ */}
  {activeTab === "orders" && (
    <div className="grid gap-6 md:grid-cols-3 animate-in fade-in slide-in-from-bottom-2 duration-300">
      
     {/* ФОРМА (СОЗДАНИЕ / РЕДАКТИРОВАНИЕ) */}
<div className="md:col-span-1">
<div className="rounded-3xl border border-border bg-glass p-5 shadow-xl backdrop-blur-xl sticky top-24">

          <h2 className="text-lg font-semibold text-foreground mb-4 flex justify-between items-center">
            {editingOrderId ? "Редактировать" : "Новый заказ"}
            {editingOrderId && (
              <button onClick={resetForm} className="text-xs text-red-400 hover:text-red-500 font-normal flex items-center gap-1">
                <X className="w-3 h-3" /> Отмена
              </button>
            )}
          </h2>

          <form onSubmit={handleSubmitOrder} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-foreground">Ссылка на товар</label>
              <input type="url" required value={productLink} onChange={(e) => setProductLink(e.target.value)} className="mt-1 block w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:border-gold focus:outline-none" placeholder="https://item.taobao.com/..." />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground">Описание / Размер</label>
              <textarea required value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 block w-full rounded-lg border border-border bg-background/50 px-3 py-2 text-sm text-foreground focus:border-gold focus:outline-none min-h-[60px] resize-none field-sizing-content" placeholder="Кроссовки Nike, 42 размер" />
            </div>
            
            <div>
              <label className="text-xs font-medium text-foreground mb-1 block">Скриншоты</label>
              
              {/* СТАРЫЕ ФОТО (при редактировании) */}
              {existingImages.length > 0 && (
                <div className="mb-3 grid grid-cols-3 gap-2">
                  {existingImages.map((url, i) => (
                    <div key={`exist-${i}`} className="relative group rounded-lg overflow-hidden border border-border/50 aspect-square bg-background/50">
                      <img src={url} alt="Превью" className="w-full h-full object-cover" />
                      <button 
                        type="button" 
                        onClick={() => setExistingImages(prev => prev.filter((_, idx) => idx !== i))} 
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* НОВЫЕ ФОТО */}
              {files.length > 0 && (
                <div className="mb-3 grid grid-cols-3 gap-2">
                  {files.map((f, i) => {
                    const previewUrl = URL.createObjectURL(f);
                    return (
                      <div key={`new-${i}`} className="relative group rounded-lg overflow-hidden border border-border/50 aspect-square bg-background/50">
                        <img src={previewUrl} alt="Превью" className="w-full h-full object-cover" onLoad={() => URL.revokeObjectURL(previewUrl)} />
                        <button type="button" onClick={() => removeFile(i)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              <label className="flex items-center justify-center w-full rounded-lg border border-dashed border-border bg-background/50 px-3 py-3 cursor-pointer hover:border-gold/50 hover:bg-gold/5 transition-colors group">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground group-hover:text-gold transition-colors"><ImagePlus className="w-4 h-4" />
                  <span>Добавить фото</span>
                </div>
                <input type="file" accept="image/*" multiple onChange={handleFileChange} className="hidden" />
              </label>
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full rounded-full bg-foreground text-background py-4 text-sm font-medium hover:bg-foreground/90">
              {isSubmitting ? "Сохранение..." : (editingOrderId ? "Сохранить изменения" : "Добавить заказ")}
            </Button>

<button 
  type="button" 
  onClick={() => {
    resetForm();
    localStorage.removeItem("orderDraft"); // Очищаем память вручную
    toast.success("Форма очищена");
  }} 
  className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center justify-center gap-1 w-full mt-2 py-2 rounded-lg border border-red-400/20 hover:bg-red-400/10"
>
  <X className="w-3.5 h-3.5" /> Очистить форму
</button>

          </form>
        </div>
      </div>

 {/* НОВОЕ: Панель поиска и фильтров */}
{activeTab === "orders" && (
<div className="flex md:hidden mb-6 flex flex-col sm:flex-row gap-3">
{/* Поле поиска */}
<div className="relative flex-1">
<Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
<input
type="text"
value={searchQuery}
onChange={(e) => setSearchQuery(e.target.value)}
placeholder="Поиск по названию или ссылке..."
className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-border bg-background/50 text-sm text-foreground focus:border-gold focus:outline-none"
/>
</div>

      {/* Выпадающий список статусов */}
      <select
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        className="flex md:hidden rounded-xl border border-border bg-background/50 px-4 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none cursor-pointer"
      >
        <option value="Все">Все статусы</option>
        <option value="Новый">Новые</option>
        <option value="Выкуплен">Выкупленные</option>
        <option value="На складе в Китае">На складе</option>
        <option value="В пути">В пути</option>
        <option value="Доставлен">Доставленные</option>
      </select>
    </div>
  )}

      {/* ИСТОРИЯ ЗАКАЗОВ */}
      <div className="md:col-span-2">
        <h2 className="text-xl font-semibold text-foreground mb-4">История заказов</h2>
        
        {orders.length === 0 ? (
          <div className="rounded-3xl border border-border bg-glass p-8 text-center text-muted-foreground text-sm">У вас пока нет заказов. Создайте первый!</div>
        ) : (
          <div className="space-y-4">
            {Object.entries(groupedOrders).map(([date, dayOrders]) => (
              <div key={date} className="rounded-2xl border border-border bg-glass overflow-hidden transition-all duration-300">
                <button onClick={() => toggleDay(date)} className="w-full flex items-center justify-between p-4 text-left font-semibold text-foreground hover:bg-white/5 transition-colors focus:outline-none">
                  <span className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-gold" />
                    {date} <span className="text-xs text-muted-foreground font-normal">({dayOrders.length} шт.)</span>
                  </span>
                  <ChevronDown className={`w-5 h-5 text-gold shrink-0 transition-transform duration-300 ${openDays[date] ? "rotate-180" : ""}`} />
                </button>

                <div className={`grid transition-all duration-300 ease-in-out ${openDays[date] ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                  <div className="overflow-hidden">
                    <div className="p-3 pt-0 space-y-3 border-t border-border/50">
                      {dayOrders.map((order: Order) => (
                        <div key={order.id} className="flex flex-col rounded-xl border border-border/50 bg-background/30 p-3 mt-3">
                          
                          <div className="flex justify-between items-start mb-2">
                            
                                {/* Новый красивый статус */}
                                <div className="flex items-center gap-1.5 mb-2">
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold border ${
    order.status === 'Новый' 
      ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
      : order.status === 'Доставлен'
      ? 'bg-green-500/10 text-green-500 border-green-500/20'
      : 'bg-gold/10 text-gold border-gold/20'
  }`}>
    <span className={`w-1.5 h-1.5 rounded-full ${
      order.status === 'Новый' ? 'bg-blue-400' : order.status === 'Доставлен' ? 'bg-green-500' : 'bg-gold'
    }`}></span>
    {order.status || "Новый"}
  </span>
</div>

                                {/* Время и кнопки */}
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] text-muted-foreground">
                                    {new Date(order.created_at).toLocaleTimeString("ru-RU", { hour: '2-digit', minute: '2-digit' })}
                                  </span>

                                  <div className="flex items-center gap-1">
                                    <button onClick={() => handleEditClick(order)} className="text-muted-foreground hover:text-gold transition-colors p-1" title="Редактировать">
                                      <Edit className="w-3.5 h-3.5" />
                                    </button>
                                    <button onClick={() => handleDeleteOrder(order.id)} className="text-muted-foreground hover:text-red-500 transition-colors p-1" title="Удалить">
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                          
                          <a href={order.product_link} target="_blank" rel="noreferrer" className="text-gold hover:underline text-xs block truncate mb-2 bg-gold/5 border border-gold/20 rounded-md px-2 py-1">{order.product_link}</a>
                          <p className="text-xs text-foreground whitespace-pre-wrap mb-3">{order.description}</p>


                          {/* ГАЛЕРЕЯ ФОТО */}
                          {order.image_urls && order.image_urls.length > 0 && (
                            <div className="flex gap-2 overflow-x-auto pb-2">
                              {order.image_urls.map((url, idx) => (
                                <div key={idx} 
                                  onClick={() => setSelectedImage(url)} 
                                  className="w-16 h-16 shrink-0 overflow-hidden rounded-lg border border-border/50 group relative block cursor-pointer"
                                >
                                  <img src={url} alt="Скриншот" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <Search className="w-4 h-4 text-white" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {/* СТАРЫЕ ФОТО */}
                          {(!order.image_urls || order.image_urls.length === 0) && order.image_url && (
                            <div 
                              onClick={() => setSelectedImage(order.image_url!)} 
                              className="w-16 h-16 shrink-0 overflow-hidden rounded-lg border border-border/50 group relative block cursor-pointer"
                            >
                              <img src={order.image_url} alt="Скриншот" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                            </div>
                          )}

{/* НОВОЕ: Кнопки для клиента */}
      <div className="flex gap-2 mt-3">
        <Button onClick={() => fetchHistory(order.id, order)} variant="outline" size="sm" className="text-xs gap-1 h-7 px-3 bg-background/50">
          <Clock className="w-3 h-3" /> История
        </Button>
        <Button 
  onClick={() => fetchReport(order.id, order)} 
  variant="outline" 
  size="sm" 
  className={`text-xs gap-1 h-7 px-3 transition-colors ${
    order.hasPhotos 
      ? 'bg-green-500/10 text-green-500 border-green-500/30 hover:bg-green-500/20' 
      : 'bg-background/50 text-muted-foreground hover:bg-background/80'
  }`}
>
  <ImagePlus className="w-3 h-3" /> 
  {order.hasPhotos ? "Фотоотчет (Есть)" : "Фотоотчет"}
</Button>
      </div>

                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )}

  {/* 2. КАК ЗАКАЗАТЬ */}
  {activeTab === "how-to" && (
    <div className="rounded-3xl border border-border bg-glass p-6 sm:p-8 shadow-xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-serif font-semibold text-foreground mb-2">Как оформить заказ?</h2>
        <p className="text-sm text-muted-foreground">Всего 4 простых шага отделяют вас от желанной покупки.</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Search className="w-16 h-16 text-gold" /></div>
          <div className="flex items-center gap-3 mb-3"><div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold/20 text-gold font-bold text-sm">1</div><h3 className="font-semibold text-foreground">Найдите товар</h3></div>
          <p className="text-sm text-muted-foreground">Скопируйте ссылку на любой товар с <span className="text-foreground font-medium">Taobao, 1688, Poizon</span> или <span className="text-foreground font-medium">Pinduoduo</span>.</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><ClipboardList className="w-16 h-16 text-gold" /></div>
          <div className="flex items-center gap-3 mb-3"><div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold/20 text-gold font-bold text-sm">2</div><h3 className="font-semibold text-foreground">Оформите заявку</h3></div>
          <p className="text-sm text-muted-foreground">Перейдите в раздел <span className="text-foreground font-medium">«Мои заказы»</span>, вставьте ссылку, укажите размер/цвет и прикрепите скриншот.</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Wallet className="w-16 h-16 text-gold" /></div><div className="flex items-center gap-3 mb-3"><div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold/20 text-gold font-bold text-sm">3</div><h3 className="font-semibold text-foreground">Оплата и выкуп</h3></div>
          <p className="text-sm text-muted-foreground">Мы проверяем продавца, согласовываем с вами детали, выкупаем товар и делаем фотоотчет со склада в Китае.</p>
        </div>
        <div className="rounded-2xl border border-white/5 bg-white/5 p-5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity"><Truck className="w-16 h-16 text-gold" /></div>
          <div className="flex items-center gap-3 mb-3"><div className="flex items-center justify-center w-8 h-8 rounded-full bg-gold/20 text-gold font-bold text-sm">4</div><h3 className="font-semibold text-foreground">Доставка</h3></div>
          <p className="text-sm text-muted-foreground">Мы упаковываем товар, отправляем его в ваш город и держим вас в курсе на каждом этапе пути.</p>
        </div>
      </div>
      <div className="mt-8 text-center bg-gold/5 border border-gold/20 rounded-xl p-4">
        <p className="text-sm text-gold">💡 <strong>Совет:</strong> Чем подробнее вы опишете товар (размер, цвет, ссылки на похожие), тем быстрее мы его выкупим!</p>
      </div>
    </div>
  )}

  {/* 3. FAQ */}
  {activeTab === "faq" && (
    <div className="rounded-3xl border border-border bg-glass p-6 sm:p-8 shadow-xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-serif font-semibold text-foreground mb-2">Частые вопросы</h2>
        <p className="text-sm text-muted-foreground">Ответы на самые популярные вопросы наших клиентов.</p>
      </div>
      <div className="space-y-3 max-w-3xl mx-auto">
        {([
          { q: "Сколько идет посылка из Китая?", a: "Стандартное время доставки карго-службами составляет от 10 до 25 дней в зависимости от вашего региона." },
          { q: "Как происходит оплата?", a: "Сначала вы оставляете заявку. Мы проверяем товар и рассчитываем точную стоимость (без учета доставки). После согласования цены вы переводите оплату, и мы выкупаем товар." },
          { 
            q: "Что делать, если пришел бракованный товар?", 
            a: (
              <div className="space-y-4">
                <p>По поводу рисков и проверки товара. Давайте зафиксируем, как это работает, чтобы избежать недопонимания в будущем:</p>
                <div className="space-y-3 pl-2">
                  <p><strong className="text-foreground">1. Проверка на складе в Китае:</strong> При поступлении товара на склад я делаю фотоотчет. Это бесплатная услуга. Если на фото вы видите, что товар явно бракованный (скол, дырка, не тот цвет) или не того размера/модели, я сразу на месте делаю возврат или замену. В этом случае я несу ответственность за то, чтобы до отправки в Беларусь приехал качественный товар.</p>
                  <p><strong className="text-foreground">2. Момент перехода ответственности:</strong> Как только я отправляю посылку из Китая (или как только вы подтвердили фотоотчет и дали добро на отправку), ответственность за товар переходит к вам. Это значит, что за брак, который не видно на фото (например, внутренние дефекты, скрытый брак, не тот размер, который вы не заметили при проверке фото), я ответственности не несу. Я выступаю как транспортный посредник.</p>
                  <p><strong className="text-foreground">3. Если брак обнаружен уже в Беларуси:</strong> Если вы получили посылку и обнаружили дефект, который не был виден на фото, к сожалению, я не могу вернуть деньги или компенсировать ущерб. Это риск покупки из Китая. Я могу помочь с поиском местного мастера для ремонта или подсказать, как открыть спор у продавца, но финансовую ответственность за качество несет сам производитель/продавец.</p>
                </div><div className="mt-4 bg-gold/5 border border-gold/20 rounded-xl p-4 text-left">
                  <p className="text-sm text-gold">💡 <strong>Важно:</strong> Пожалуйста, внимательно проверяйте фотоотчет перед отправкой. Если вы сомневаетесь в качестве какой-то детали, напишите мне сразу, я сделаю дополнительные фото или видео. Если вы подтвердили отправку, значит, вас все устраивает, и дальше риски лежат на вас.</p>
                </div>
              </div>
            )
          },

          { 
            q: "С какими площадками и приложениями вы работаете?", 
            a: (
              <div className="space-y-4">
                <p>Мы работаем с ключевыми платформами Китая, которые позволяют находить товары напрямую у производителей и поставщиков. Вот основные из них:</p>
                <div className="space-y-3 pl-2">
                  <p><strong className="text-foreground">1. Taobao (淘宝)</strong> Крупнейший маркетплейс Китая (входит в Alibaba Group). Здесь можно найти практически всё: от одежды и электроники до товаров для дома. Отлично подходит для поиска образцов, трендовых товаров и мелких партий для тестирования. Интерфейс на китайском, но есть встроенные инструменты перевода и оплата международными картами.</p> 
                  <p><strong className="text-foreground">2. Pinduoduo (拼多多)</strong> Один из самых дешёвых маркетплейсов Китая, работающий по модели коллективных покупок. Цены здесь ниже, чем на Taobao, потому что площадка работает напрямую с фабриками и небольшими производителями. Идеально подходит для предпринимателей, которые закупают товары большими партиями.</p>
                  <p><strong className="text-foreground">3. 1688.com</strong> Крупнейшая оптовая B2B-платформа Китая (тоже часть Alibaba Group). Здесь продают реальные производители и фабрики, поэтому цены на товары минимальные. Лучший выбор для крупных оптовых закупок и поиска прямых поставщиков. Работа с площадкой обычно требует посредника из-за китайского языка и внутренней логистики.</p>
                  <p><strong className="text-foreground">3. Poizon (得物)</strong>Специализированный маркетплейс оригинальных брендовых товаров: кроссовки, одежда, аксессуары, сумки, игрушки (например, Labubu). Главная фишка — многоступенчатая проверка подлинности: каждый товар проходит через ИИ и экспертов, прежде чем отправиться покупателю. Идеально для тех, кому нужны оригинальные брендовые вещи, а не реплики.</p>              
                </div>
              </div>
            )
          },

          { q: "Можно ли заказать несколько товаров?", a: "Да, конечно! Вы можете добавить сколько угодно заказов через форму. Мы объединим их в одну посылку, чтобы сэкономить на доставке. Ограничений по весу нет." }
        ] as { q: string; a: React.ReactNode }[]).map((faq, index) => (
          <div key={index} className="rounded-2xl border border-white/5 bg-white/5 overflow-hidden transition-all duration-300">
            <button onClick={() => setOpenFaq(openFaq === index ? null : index)} className="w-full flex items-center justify-between p-5 text-left font-semibold text-foreground hover:bg-white/5 transition-colors focus:outline-none">
              <span className="flex items-center gap-2 pr-4"><span className="text-gold">Q:</span> {faq.q}</span>
              <ChevronDown className={`w-5 h-5 text-gold shrink-0 transition-transform duration-300 ${openFaq === index ? "rotate-180" : ""}`} />
            </button>
            <div className={`grid transition-all duration-300 ease-in-out ${openFaq === index ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <div className="px-5 pb-5 pt-0 pl-8 text-sm text-muted-foreground">{faq.a}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )}

  {/* 4. ПОДДЕРЖКА */}
  {activeTab === "support" && (
    <div className="rounded-3xl border border-border bg-glass p-8 shadow-xl backdrop-blur-xl text-center animate-in fade-in slide-in-from-bottom-2 duration-300">
      <MessageCircle className="w-12 h-12 text-gold mx-auto mb-4" />
      <h2 className="text-2xl font-semibold text-foreground mb-2">Нужна помощь?</h2>
      <p className="text-sm text-muted-foreground mb-6">Если у вас возникли вопросы по заказу или доставке, напишите мне лично в Telegram.</p>
      <a href="https://t.me/Ikonkaaa" target="_blank" rel="noreferrer">
        <Button className="rounded-full bg-[#2AABEE] text-white px-8 py-5 hover:bg-[#229ED9] transition-colors gap-2">
          <MessageCircle className="w-5 h-5" /> Написать в Telegram
        </Button>
      </a>
    </div>
  )}

  {/* МОДАЛЬНОЕ ОКНО ДЛЯ ПРОСМОТРА ФОТО */}
  {selectedImage && (
    <div 
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={() => setSelectedImage(null)}
    >
      <button 
        className="absolute top-6 right-6 text-white hover:text-gold bg-black/50 hover:bg-white/10 p-2 rounded-full transition-colors z-50"
        onClick={() => setSelectedImage(null)}
      >
        <X className="w-8 h-8" />
      </button>
      <img 
        src={selectedImage} 
        alt="Просмотр" 
        className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  )}

{/* МОДАЛКА ИСТОРИИ ДЛЯ КЛИЕНТА */}
{selectedHistoryOrder && (
<div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setSelectedHistoryOrder(null)}>
<div className="bg-background border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
<button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground" onClick={() => setSelectedHistoryOrder(null)}>
<X className="w-5 h-5" />
</button>
<h3 className="text-xl font-semibold mb-4 text-foreground">История заказа</h3>
<div className="space-y-4">
{historyData.length === 0 ? (
<p className="text-sm text-muted-foreground">История пока пуста.</p>
) : (
historyData.map((s, i) => (
<div key={s.id} className="flex gap-3 items-start">
<div className="w-2 h-2 mt-1.5 rounded-full bg-gold shrink-0"></div>
<div>
<p className="text-sm font-medium text-foreground">{s.status}</p>
<p className="text-xs text-muted-foreground">{new Date(s.created_at).toLocaleString("ru-RU")}</p>
</div>
</div>
))
)}
</div>
</div>
</div>
)}

  {/* МОДАЛКА ФОТООТЧЕТА ДЛЯ КЛИЕНТА */}
  {selectedReportOrder && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm" onClick={() => setSelectedReportOrder(null)}>
      <div className="bg-background border border-border rounded-2xl p-6 max-w-2xl w-full shadow-2xl relative" onClick={e => e.stopPropagation()}>
        <button className="absolute top-4 right-4 text-muted-foreground hover:text-foreground z-10" onClick={() => setSelectedReportOrder(null)}>
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-xl font-semibold mb-4 text-foreground">Фотоотчет со склада</h3>
        <div className="flex justify-end mb-2">
              <a 
                href={reportPhotos[0]} 
                download={`report-${selectedReportOrder.id}.jpg`} 
                target="_blank"
                className="text-sm flex items-center gap-1 text-gold hover:text-gold/80 transition-colors bg-gold/10 px-3 py-1.5 rounded-full border border-gold/20"
              >
                <Download className="w-4 h-4" /> Скачать
              </a>
            </div>
        {reportPhotos.length === 0 ? (
          <p className="text-sm text-muted-foreground">Администратор еще не загрузил фотоотчет.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
            {reportPhotos.map((url, i) => (
  <div key={i} className="relative group rounded-xl overflow-hidden border border-border/50 aspect-square">
    {/* Сама картинка */}
    <img 
      src={url} 
      alt="Фотоотчет" 
      className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform" 
      onClick={() => setSelectedImage(url)} 
    />
    
    {/* Кнопка скачивания (появляется при наведении) */}
    <a
href={url}
download={`photo-${i + 1}.jpg`}
target="_blank"
rel="noopener noreferrer"
onClick={(e) => e.stopPropagation()}
className="absolute bottom-2 right-2 bg-black/60 text-white p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gold hover:text-black"
title="Скачать фото"
    >
      <Download className="w-4 h-4" />
    </a>
  </div>
))}
          </div>
        )}
      </div>
    </div>
  )}

</div>
);
}