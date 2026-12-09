import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/login")({
component: LoginPage,
});

function LoginPage() {
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [errorMsg, setErrorMsg] = useState<string | null>(null); // Стейт для ошибки на экране
const navigate = useNavigate();

const handleLogin = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);
setErrorMsg(null); // Сбрасываем прошлую ошибку

const safeUsername = username.trim().toLowerCase();
const fakeEmail = `${safeUsername}@gmail.com`;

try {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: fakeEmail,
    password: password,
  });

  if (error) {
    // Если ошибка от Supabase (неверный пароль или юзер удален)
    setErrorMsg("Неверный логин или пароль. Либо аккаунт был удален.");
    toast.error("Ошибка входа", { description: error.message });
  } else {
    // Если всё ок
    toast.success("Успех!", { description: "Вы вошли в систему" });
    navigate({ to: "/dashboard" });
  }
} catch (err) {
  // Если сломался интернет или сервер
  setErrorMsg("Ошибка соединения. Попробуйте еще раз.");
} finally {
  // В любом случае выключаем загрузку кнопки
  setLoading(false);
}
};

return (
<div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
<div className="relative w-full max-w-md space-y-8 rounded-3xl border border-border bg-glass p-8 shadow-xl backdrop-blur-xl">

    {/* КНОПКА НАЗАД */}
    <Link 
      to="/" 
      className="absolute left-6 top-6 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-gold"
    >
      <ArrowLeft className="size-4" />
      <span className="hidden sm:inline"></span>
    </Link>

    <div className="text-center mt-4">
      <h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
        Вход в аккаунт
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Нет аккаунта? <Link to="/register" className="text-gold hover:underline">Зарегистрироваться</Link>
      </p>
    </div>

    {/* БЛОК С ОШИБКОЙ (Появляется, если что-то не так) */}
    {errorMsg && (
      <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-center text-sm text-red-500">
        {errorMsg}
      </div>
    )}

    <form className="mt-6 space-y-5" onSubmit={handleLogin}>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground">Логин</label>
          <input 
            type="text" 
            required 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            className="mt-1 block w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold" 
            placeholder="Ваш логин" 
          />
        </div>
        <div>
          <label className="text-sm font-medium text-foreground">Пароль</label>
          <input 
            type="password" 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="mt-1 block w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold" 
            placeholder="••••••••" 
          />
        </div>
      </div>
      <Button type="submit" disabled={loading} className="w-full rounded-full bg-foreground text-background py-6 text-base font-medium hover:bg-foreground/90 mt-6">
        {loading ? "Загрузка..." : "Войти"}
      </Button>
    </form>
  </div>
</div>
);
}