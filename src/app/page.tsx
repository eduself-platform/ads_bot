const modules = [
  {
    number: "01",
    title: "Reklama kampaniyalari",
    description: "Reklama yaratish, moderatsiya va tarqatish jarayonlari.",
    status: "Backend"
  },
  {
    number: "02",
    title: "Telegram kanallar",
    description: "Kanal va guruhlarni ro'yxatdan o'tkazish hamda tekshirish.",
    status: "Backend"
  },
  {
    number: "03",
    title: "To'lovlar",
    description: "To'lov rekvizitlari, cheklarni yuborish va tasdiqlash.",
    status: "Foundation"
  },
  {
    number: "04",
    title: "Offer va joylashtirish",
    description: "Publisher takliflari va Telegram postlarini avtomatik joylash.",
    status: "Foundation"
  }
];

export default function HomePage() {
  return (
    <main className="min-h-screen px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7657f6] text-lg font-bold text-white">
              A
            </div>
            <div>
              <p className="text-lg font-semibold tracking-tight">AdsBot</p>
              <p className="text-xs text-[var(--muted)]">Advertising marketplace</p>
            </div>
          </div>
          <div className="flex items-center gap-2"><a href="/login" className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-medium">Kirish</a><a href="/dashboard" className="rounded-xl bg-[#7657f6] px-4 py-2 text-sm font-semibold text-white">Kabinet</a></div>
        </header>

        <section className="grid gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:py-24">
          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#7657f6]">
              Telegram advertising ecosystem
            </p>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
              Telegram reklamasi uchun yagona marketplace.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-[var(--muted)] sm:text-lg">
              Reklama beruvchilar va Telegram kanal egalari uchun kampaniya,
              to&apos;lov, taklif va reklama joylashtirish jarayonlarini bitta
              platformada boshqarish.
            </p>
          </div>

          <div className="rounded-3xl border border-[var(--border)] bg-white p-6 shadow-[0_20px_70px_-45px_rgba(30,25,70,0.3)]">
            <p className="text-sm text-[var(--muted)]">Loyiha holati</p>
            <p className="mt-2 text-3xl font-semibold">Marketplace beta</p>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-[#eeedf2]">
              <div className="h-full w-[70%] rounded-full bg-[#7657f6]" />
            </div>
            <div className="mt-3 flex justify-between text-xs text-[var(--muted)]">
              <span>Backend va integratsiyalar</span>
              <span>70%</span>
            </div>
          </div>
        </section>

        <section className="pb-16">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-sm font-medium text-[var(--muted)]">Platforma modullari</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">Asosiy yo&apos;nalishlar</h2>
            </div>
            <span className="text-sm text-[var(--muted)]">01 — 04</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((module) => (
              <article
                key={module.number}
                className="rounded-3xl border border-[var(--border)] bg-white p-6 transition-transform hover:-translate-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#7657f6]">
                    {module.number}
                  </span>
                  <span className="rounded-full bg-[#f3f4f6] px-3 py-1 text-xs text-[var(--muted)]">
                    {module.status}
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-semibold">{module.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-[var(--muted)]">
                  {module.description}
                </p>
              </article>
            ))}
          </div>
        </section>

        <footer className="border-t border-[var(--border)] py-6 text-sm text-[var(--muted)]">
          AdsBot · Telegram Advertising Marketplace · Beta
        </footer>
      </div>
    </main>
  );
}