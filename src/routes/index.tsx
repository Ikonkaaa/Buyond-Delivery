import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type CSSProperties } from "react";
import { ArrowRight, Link2, Moon, PackageCheck, Snowflake, Sun, Truck } from "lucide-react";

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

        <section className="grid gap-5 pb-28 md:grid-cols-3" aria-label="Как оформить заказ">
          {steps.map(({ icon: Icon, num, title, text }) => (
            <article
              key={title}
              className="seasonal-card relative rounded-3xl border border-glass-border bg-glass p-7 shadow-[var(--shadow-card)] backdrop-blur-xl transition-[border-color,transform] hover:-translate-y-1 hover:border-gold/50"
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
      </main>
      <WinterFooter />
    </div>
  );
}
