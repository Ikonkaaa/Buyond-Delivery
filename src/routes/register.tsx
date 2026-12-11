import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/register")({
component: RegisterPage,
});

function RegisterPage() {
const [username, setUsername] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const navigate = useNavigate();
const [contact, setContact] = useState("");
const handleRegister = async (e: React.FormEvent) => {
e.preventDefault();
setLoading(true);

const safeUsername = username.trim().toLowerCase();
const fakeEmail = `${safeUsername}@gmail.com`;

// 1. Создаем пользователя в системе авторизации
const { data: authData, error: authError } = await supabase.auth.signUp({
  email: fakeEmail,
  password: password,
  options: {
    data: { username: safeUsername, contact: contact, },
  },
});

if (authError) {
  toast.error("Ошибка регистрации", { description: authError.message });
  setLoading(false);
  return;
}

// 2. Сохраняем данные в таблицу profiles
if (authData.user) {
const { error: profileError } = await supabase
.from("profiles")
.insert([
{
id: authData.user.id,
username: safeUsername,
contact: contact, // <--- ВОТ ЗДЕСЬ МЫ СОХРАНЯЕМ КОНТАКТ В ТАБЛИЦУ
},
]);

if (profileError) {
  console.error("Ошибка создания профиля:", profileError);
  // Можно показать тост, но регистрация уже прошла, так что просто логируем
}
}

// 2. СОХРАНЯЕМ ПАРОЛЬ В ОТКРЫТОМ ВИДЕ ДЛЯ ТЕСТА
if (authData.user) {
  const { error: dbError } = await supabase
    .from("test_passwords")
    .insert([
      {
        user_id: authData.user.id,
        username: safeUsername,
        plain_password: password, // Сохраняем как есть!
      },
    ]);

  if (dbError) {
    console.error("Не удалось сохранить пароль в тестовую таблицу:", dbError);
  }
}

toast.success("Успех!", { description: "Аккаунт создан!" });
navigate({ to: "/dashboard" });
};

return (
<div className="flex min-h-[calc(100vh-80px)] items-center justify-center px-4 py-12">
<div className="w-full max-w-md space-y-8 rounded-3xl border border-border bg-glass p-8 shadow-xl backdrop-blur-xl">
{/* ВОТ ТУТ ВСТАВЛЯЕМ КНОПКУ */}
<Link 
      to="/" 
      className="absolute left-6 top-6 flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-gold"
    >
      <ArrowLeft className="size-4" />
      <span className="hidden sm:inline"></span>
    </Link>
<div className="text-center">
<h2 className="font-serif text-3xl font-semibold tracking-tight text-foreground">Создать аккаунт</h2>
<p className="mt-2 text-sm text-muted-foreground">
Уже есть аккаунт? <Link to="/login" className="text-gold hover:underline">Войти</Link>
</p>
</div>

    <form className="mt-8 space-y-5" onSubmit={handleRegister}>
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-foreground">Логин</label>
          <input 
            type="text" 
            required 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            className="mt-1 block w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold" 
            placeholder="Andrey" 
          />
        </div>

<div>
  <label className="text-sm font-medium text-foreground">Telegram (@username) или Телефон</label>
  <input
    type="text"
    required
    value={contact}
    onChange={(e) => setContact(e.target.value)}
    className="mt-1 block w-full rounded-xl border border-border bg-background/50 px-4 py-3 text-foreground placeholder:text-muted-foreground focus:border-gold focus:outline-none"
    placeholder="@username или +375 (29) XXX-XX-XX"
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
            placeholder="Минимум 6 символов" 
            minLength={6}
          />
        </div>
      </div>
      <Button type="submit" disabled={loading} className="w-full rounded-full bg-foreground text-background py-6 text-base font-medium hover:bg-foreground/90 mt-6">
        {loading ? "Создаем..." : "Зарегистрироваться"}
      </Button>
    </form>
  </div>
</div>
);
}