import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, Link2, Moon, PackageCheck, Snowflake, Sun, Truck, ShieldCheck, Wallet, MessageCircle, ChevronDown } from "lucide-react";

import { setBaseTheme, setNewYearMode } from "@/lib/theme-preferences";
import { Button } from "@/components/ui/button";
import { DeliverySleigh, HeaderSanta, SantaHat, SparklingGift, WinterFooter } from "@/components/seasonal-illustrations";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Buyond Delivery | Товары из Китая под ключ " },
      { name: "description", content: "Выкупим и доставим товары с Taobao, 1688, Poizon и Pinduoduo. Просто пришлите ссылку." },
      { property: "og:title", content: "Buyond Delivery — товары из Китая без лишних хлопот" },
      { property: "og:description", content: "Премиальный сервис выкупа и доставки товаров с Taobao, 1688, Poizon и Pinduoduo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    setBaseTheme(next ? "dark" : "light");
  };
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={dark ? "Светлая тема" : "Тёмная тема"}
      className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-transparent hover:border-gold/60 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
    >
      {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}

const steps = [
  { icon: Link2, num: "1", title: "Пришлите ссылку", text: "Скопируйте ссылку на товар с Taobao, 1688, Poizon или Pinduoduo и отправьте нам." },
  { icon: Truck, num: "2", title: "Мы выкупим и доставим", text: "Проверим продавца, оплатим заказ и организуем доставку до вашего города." },
  { icon: PackageCheck, num: "3", title: "Получите заказ", text: "Самовывоз или доставка: Минск и другие города" },
];

function Index() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-16rem] top-[4rem] h-[28rem] w-[28rem] rounded-full blur-3xl"
        style={{ background: "radial-gradient(closest-side, var(--gold-glow), transparent)" }}
      />
      <div className="relative z-10">
      </div>

      <main className="relative z-10 mx-auto max-w-6xl px-6">
        <section className="relative mx-auto max-w-3xl py-24 text-center sm:py-32">
          <DeliverySleigh />
          <p className="mb-6 inline-flex rounded-full border border-primary/30 bg-primary/5 px-4 py-1.5 text-[0.7rem] uppercase tracking-[0.22em] text-primary-strong backdrop-blur-md dark:text-cream">
            Taobao · 1688 · Poizon · Pinduoduo
          </p>
          <h1 className="font-display text-5xl font-medium leading-[1.08] text-balance sm:text-7xl">
            <span className="text-gold-strong"><span className="relative inline-block"><SantaHat className="heading-hat" />З</span>аказывайте товары из Китая</span>{" "}
            <span className="italic text-primary">легко и просто</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground text-pretty">
            Выкупаем товары с крупнейших китайских площадок, проверяем качество и доставляем до вас — без языкового барьера и лишних хлопот.
          </p>
          <Link to="/login">
          <Button className="seasonal-button mt-10 inline-flex h-auto items-center gap-2 rounded-full border border-primary bg-primary px-8 py-4 text-base font-medium text-primary-foreground shadow-[var(--shadow-button)] transition-[border-color,transform] hover:bg-primary hover:-translate-y-0.5 hover:border-gold/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background">
            Оформить заказ <ArrowRight className="size-4" />
          </Button>
          </Link>
        </section>

        <section className="grid gap-5 pb-16 md:grid-cols-3" aria-label="Как оформить заказ">
          {steps.map(({ icon: Icon, num, title, text }) => (
            <article
              key={title}
              className="seasonal-card relative rounded-3xl border border-glass-border bg-glass p-7 shadow-[var(--shadow-card)] backdrop-blur-xl transition-[border-color,transform] hover:-translate-y-1 hover:border-gold/50 animate-in fade-in slide-in-from-bottom-8 duration-700"
            >
               <Snowflake className="card-snowflake new-year-only" />
              <SparklingGift />
              <div className="mb-6 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Icon className="size-5" />
              </div>
              <h2 className="font-display text-2xl font-semibold leading-tight">
                <span className="text-primary dark:text-gold">{num}.</span> {title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </section>
        
{/* НОВОЕ: FAQ на главной */}
        <section className="pb-20">
          <div className="text-center mb-8">
            <h2 className="font-display text-3xl font-semibold text-foreground mb-2">Частые вопросы</h2>
          </div>
          <div className="space-y-3 max-w-3xl mx-auto">
            {[
              { q: "Сколько идет посылка?", a: "Обычно от 10 до 25 дней в зависимости от вашего города и выбранной службы доставки." },
              { q: "Как происходит оплата?", a: "Вы оставляете заявку на сайте, мы проверяем товар и рассчитываем стоимость. После согласования вы переводите оплату." },
              { q: "Можно ли заказать несколько товаров?", a: "Да, вы можете добавить сколько угодно товаров. Мы объединим их в одну посылку для экономии на доставке." }
            ].map((faq, index) => (
              <details key={index} className="group rounded-2xl border border-glass-border bg-glass overflow-hidden">
                <summary className="flex items-center justify-between p-5 font-semibold text-foreground cursor-pointer list-none">
                  {faq.q}
                  <ChevronDown className="w-5 h-5 text-gold transition-transform group-open:rotate-180" />
                </summary>
                <div className="px-5 pb-5 pt-0 text-sm text-muted-foreground">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </section>

{/* НОВОЕ: Гарантии */}
        <section className="pb-20">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-glass-border bg-glass p-6 text-center">
              <ShieldCheck className="w-10 h-10 text-gold mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Проверка качества</h3>
              <p className="text-sm text-muted-foreground">Делаем фотоотчет на складе в Китае перед отправкой.</p>
            </div>
            <div className="rounded-2xl border border-glass-border bg-glass p-6 text-center">
              <Truck className="w-10 h-10 text-gold mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Быстрая доставка</h3>
              <p className="text-sm text-muted-foreground">Отправляем карго-службами от 10 до 25 дней в зависимости от региона.</p>
            </div>
            <div className="rounded-2xl border border-glass-border bg-glass p-6 text-center">
              <Wallet className="w-10 h-10 text-gold mx-auto mb-3" />
              <h3 className="font-semibold text-foreground mb-2">Прозрачная оплата</h3>
              <p className="text-sm text-muted-foreground">Сначала согласовываем цену, только потом выкупаем товар.</p>
            </div>
          </div>
        </section>

{/* Плавающая кнопка связи */}
        <a 
          href="https://t.me/Ikonkaaa" 
          target="_blank" 
          rel="noreferrer"
          className="fixed bottom-24 right-6 z-40 bg-glass border border-gold/30 text-gold p-4 rounded-full shadow-[0_4px_20px_rgba(212,175,55,0.2)] hover:bg-gold hover:text-black transition-all duration-300 hover:scale-110 flex items-center justify-center group"
          title="Написать в Telegram"
        >
          <MessageCircle className="w-6 h-6" />
          {/* Текст, который появляется при наведении */}
          <span className="absolute right-full mr-3 bg-background border border-border text-foreground text-sm px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
            Написать нам
          </span>
        </a>

{/* НОВОЕ: Логотипы площадок */}
<section className="pb-16 pt-8 border-t border-white/5 animate-in fade-in slide-in-from-bottom-8 duration-1000">
<p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-widest mb-8">
Работаем с крупнейшими площадками
</p>
<div className="flex flex-wrap justify-center items-center gap-8 sm:gap-16 opacity-70">
{/* Taobao */}
<div className="flex items-center gap-2 group cursor-default">
<span className="text-2xl font-bold font-sans text-orange-500 group-hover:scale-110 transition-transform">淘</span>
<span className="text-xl font-semibold text-foreground group-hover:text-orange-400 transition-colors">Taobao</span>
</div>

        {/* 1688 */}
        <div className="flex items-center gap-2 group cursor-default">
          <span className="text-2xl font-bold font-sans text-orange-600 group-hover:scale-110 transition-transform">1688</span>
          <span className="text-xl font-semibold text-foreground group-hover:text-orange-500 transition-colors">1688</span>
        </div>

        {/* Poizon */}
        <div className="flex items-center gap-2 group cursor-default">
          <span className="text-2xl font-bold font-sans text-black bg-white px-2 py-0.5 rounded group-hover:scale-110 transition-transform">P</span>
          <span className="text-xl font-semibold text-foreground group-hover:text-gray-300 transition-colors">Poizon</span>
        </div>

        {/* Pinduoduo */}
        <div className="flex items-center gap-2 group cursor-default">
          <span className="text-2xl font-bold font-sans text-red-500 group-hover:scale-110 transition-transform">拼</span>
          <span className="text-xl font-semibold text-foreground group-hover:text-red-400 transition-colors">Pinduoduo</span>
        </div>
      </div>
    </section>

      </main>
      <WinterFooter />
    </div>
  );
}
