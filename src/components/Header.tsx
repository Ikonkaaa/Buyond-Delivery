import { useState, useEffect } from "react";
import { Moon, Sun, Snowflake, User } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { setBaseTheme, setNewYearMode } from "@/lib/theme-preferences";
import { Button } from "@/components/ui/button";
import { SantaHat } from "@/components/seasonal-illustrations";
import { PixelSanta } from "./PixelSanta";
import { supabase } from "@/lib/supabase"; // Импорт базы для проверки входа

function ThemeToggle() {
const [dark, setDark] = useState(true);
useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
const toggle = () => {
const next = !dark;
setDark(next);
setBaseTheme(next ? "dark" : "light");
};
return (
<Button variant="ghost" size="icon" onClick={toggle} className="rounded-full text-muted-foreground hover:text-gold shrink-0 h-8 w-8 sm:h-10 sm:w-10">
{dark ? <Sun className="size-4 sm:size-5" /> : <Moon className="size-4 sm:size-5" />}
</Button>
);
}

function NewYearToggle() {
const [enabled, setEnabled] = useState(false);
useEffect(() => setEnabled(document.documentElement.classList.contains("theme-new-year")), []);
const toggle = () => {
const next = !enabled;
setEnabled(next);
setNewYearMode(next);
};

const buttonClass = `inline-flex items-center gap-1.5 sm:gap-2 rounded-full border px-2 py-1 sm:px-3 sm:py-1.5 text-xs shrink-0 ${ enabled ? "border-gold text-gold" : "border-border text-muted-foreground" }`;

return (
<Button variant="ghost" onClick={toggle} className={buttonClass}>
<Snowflake className="size-3 sm:size-4" />
<span className="hidden md:inline">Новогоднее настроение</span>
</Button>
);
}

export function Header() {
// Стейт для хранения данных пользователя (авторизован или нет)
const [session, setSession] = useState<any>(null);

useEffect(() => {
// Проверяем сессию при загрузке страницы
supabase.auth.getSession().then(({ data: { session } }) => {
setSession(session);
});

// Слушаем изменения (если вошел или вышел — обновляем шапку)
const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
  setSession(session);
});

return () => subscription.unsubscribe();
}, []);

return (
<header className="relative z-50 w-full bg-transparent">
<div
aria-hidden
className="pointer-events-none absolute left-1/2 top-[-30rem] h-[60rem] w-[80rem] -translate-x-1/2 rounded-full blur-[120px] opacity-40 dark:opacity-30"
style={{ background: "radial-gradient(closest-side, var(--glow), transparent)" }}
/>

  <div className="relative z-50 mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-3 sm:py-4 gap-3 sm:gap-0">
    
    {/* ВЕРХНИЙ РЯД (Бренд) */}
    <div className="flex items-center gap-2.5 sm:gap-3 w-full sm:w-auto justify-center sm:justify-start">
      <Link to="/" className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full border-2 border-gold/70 bg-[#111111] flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)] relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-tr from-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 sm:w-6 sm:h-6 text-gold relative z-10">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
          <path d="M2 12h20" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" stroke="currentColor" strokeWidth="1.5" opacity="0.4"/>
          <path d="M22 2L11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M22 2l-7 20-4-9-9-4 20-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" fillOpacity="0.2"/>
        </svg>
      </Link>

      <div className="relative flex flex-col font-serif text-[12px] sm:text-[15px] md:text-[17px] font-semibold leading-[1.2] tracking-wide text-zinc-800 dark:text-zinc-200">
        <div className="flex items-center">
          <span className="relative inline-flex items-center">
            <SantaHat className="absolute -top-4 sm:-top-5 -left-1.5 sm:-left-2 w-5 h-5 sm:w-7 sm:h-7 z-10" />
            Покупка за границей — вовсе не беда:
          </span>
        </div>
        <div>
          <span className="text-amber-600 dark:text-gold">Buyond Delivery</span> привезет всё сюда
        </div>
      </div>
      
      <div className="ml-1 sm:ml-2 w-6 h-9 sm:w-6 sm:h-10 new-year-only">
        <PixelSanta className="w-full h-full" />
      </div>
    </div>

    {/* НИЖНИЙ РЯД (Кнопки и Тумблеры) */}
    <nav className="relative z-50 flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 w-full sm:w-auto mt-1 sm:mt-0">
      <ThemeToggle />
      <NewYearToggle />
      
      {/* ЛОГИКА ОТОБРАЖЕНИЯ КНОПОК В ЗАВИСИМОСТИ ОТ АВТОРИЗАЦИИ */}
      {session ? (
        // Если пользователь вошел
        <Link to="/login">
        
        </Link>
      ) : (
        // Если пользователь НЕ вошел
        <>
          <Link to="/login">
            <Button variant="ghost" className="rounded-full text-xs sm:text-sm px-2 sm:px-3 text-zinc-700 dark:text-muted-foreground hover:text-zinc-900 dark:hover:text-foreground h-8 sm:h-10">
              Вход
            </Button>
          </Link>
          
          <Link to="/register">
            <Button className="rounded-full bg-zinc-900 text-white dark:bg-foreground dark:text-background hover:bg-zinc-800 dark:hover:bg-foreground/90 px-3 sm:px-4 text-xs sm:text-sm h-8 sm:h-10">
              Регистрация
            </Button>
          </Link>
        </>
      )}
    </nav>
  </div>

  {/* ЛИНИИ-РАЗДЕЛИТЕЛИ */}
  <div className="absolute top-full left-0 w-full h-4 pointer-events-none z-0">
    {/* Обычная тема: с точками */}
    <div className="hidden [html:not(.theme-new-year)_&]:block w-full h-full">
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-gold/20 to-transparent"></div>
      <div className="absolute top-0 inset-x-0 flex justify-between px-12">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="-mt-[3.5px] size-2 rounded-full bg-gold/80 shadow-[0_0_10px_var(--gold)]"></div>
        ))}
      </div>
    </div>
    {/* Новогодняя тема: золотая линия без точек */}
    <div className="hidden [html.theme-new-year_&]:block w-full h-full">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-gold to-transparent shadow-[0_0_12px_rgba(212,175,55,0.8)]"></div>
    </div>
  </div>
</header>
);
}