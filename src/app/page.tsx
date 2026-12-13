import Link from "next/link";

const Icon = ({ name, className = "" }: { name: string; className?: string }) => (
  <span aria-hidden="true" className={`material-symbols-rounded ${className}`}>
    {name}
  </span>
);

const steps = [
  {
    number: "01",
    icon: "edit_square",
    title: "Reklamangizni tayyorlang",
    description: "Post matni, rasm yoki videoni yuboring. Reklama qaysi yo‘nalishga tegishli ekanini belgilang."
  },
  {
    number: "02",
    icon: "verified_user",
    title: "Tekshiruv va to‘lov",
    description: "Reklama moderatsiyadan o‘tadi. Tasdiqlangach, to‘lovni amalga oshirib, jarayonni kuzatib boring."
  },
  {
    number: "03",
    icon: "campaign",
    title: "Mos kanallardan taklif oling",
    description: "Kampaniyangizga mos kanal egalari reklama taklifini ko‘radi va joylashtirishga rozilik beradi."
  },
  {
    number: "04",
    icon: "send",
    title: "Reklama joylashtiriladi",
    description: "Taklif qabul qilingach, post Telegram kanalida e’lon qilinadi. Holatini kabinetingizdan kuzatasiz."
  }
];

const advertiserBenefits = [
  "Kerakli auditoriyaga mos Telegram kanallar",
  "Rasm, video va havolali reklama postlari",
  "Moderatsiya va to‘lov holatini bir joyda kuzatish",
  "Har bir taklifni ko‘rib chiqish va boshqarish"
];

const publisherBenefits = [
  "Kanal yoki guruhingizni marketplace’ga qo‘shish",
  "Mavzuyingizga mos reklama takliflarini olish",
  "Har bir taklifni qabul qilish yoki rad etish",
  "Joylashtirilgan reklama va kanal faolligini kuzatish"
];

const faqs = [
  {
    question: "AdsBot kimlar uchun?",
    answer: "AdsBot reklama beruvchilar, biznes egalari va Telegram kanal yoki guruh administratorlari uchun. Har ikki rolni bitta akkaunt orqali ishlatish mumkin."
  },
  {
    question: "Reklama qanday joylashtiriladi?",
    answer: "Reklama materiallarini yuborasiz, kampaniya tekshiruvdan o‘tadi va to‘lov tasdiqlanadi. Shundan keyin mos kanal egalari taklifni qabul qilishi mumkin. Qabul qilingan taklif bo‘yicha post kanalga joylashtiriladi."
  },
  {
    question: "Kanal egasi reklama taklifini rad eta oladimi?",
    answer: "Ha. Kanal egasi har bir kelgan taklifni alohida ko‘rib chiqadi va o‘zi qaror qiladi."
  },
  {
    question: "Barcha jarayonni qayerdan kuzataman?",
    answer: "Kampaniyalar, takliflar, to‘lovlar va kanal ma’lumotlari shaxsiy kabinetingizda ko‘rinadi. Telegram bot esa asosiy amallarni tez bajarishga yordam beradi."
  }
];

export default function HomePage() {
  return (
    <main className="overflow-hidden bg-[#f7f7fb] text-[#17152b]">
      <div className="relative isolate">
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -right-40 -top-44 h-[34rem] w-[34rem] rounded-full bg-[#e6e0ff] blur-3xl" />
          <div className="absolute -left-52 top-[35rem] h-[28rem] w-[28rem] rounded-full bg-[#eeeaff] blur-3xl" />
        </div>

        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-3" aria-label="AdsBot bosh sahifa">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#6d52ed] text-white shadow-lg shadow-[#6d52ed]/20">
              <Icon name="campaign" className="text-[25px]" />
            </span>
            <span>
              <span className="block text-[19px] font-extrabold tracking-[-0.06em]">adsbot</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#85819a]">Telegram marketplace</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#66627a] lg:flex">
            <a className="transition hover:text-[#6d52ed]" href="#qanday-ishlaydi">Qanday ishlaydi</a>
            <a className="transition hover:text-[#6d52ed]" href="#reklama-beruvchi">Reklama beruvchilar</a>
            <a className="transition hover:text-[#6d52ed]" href="#kanal-egalari">Kanal egalari</a>
            <a className="transition hover:text-[#6d52ed]" href="#savollar">Savollar</a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <a href="/login" className="hidden rounded-full px-4 py-3 text-sm font-bold text-[#4f4a66] transition hover:bg-white sm:inline-flex">Kirish</a>
            <a href="/dashboard" className="inline-flex items-center gap-2 rounded-full bg-[#6d52ed] px-4 py-3 text-[12px] font-bold text-white shadow-lg shadow-[#6d52ed]/20 transition hover:-translate-y-0.5 hover:bg-[#5c43d6] sm:px-5 sm:text-sm">
              Boshlash <Icon name="arrow_outward" className="text-[17px]" />
            </a>
          </div>
        </header>

        <section className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-12 sm:px-8 sm:pt-16 lg:grid-cols-[0.96fr_1.04fr] lg:gap-8 lg:px-10 lg:pb-28 lg:pt-20">
          <div className="relative z-10">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e5e0fa] bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#6d52ed] shadow-sm shadow-[#33236f]/5">
              <span className="h-2 w-2 rounded-full bg-[#8acb69]" />
              Reklama va kanallar bir joyda
            </div>
            <h1 className="max-w-[650px] text-[clamp(3.1rem,6.2vw,5.5rem)] font-extrabold leading-[0.99] tracking-[-0.075em] text-[#19162e]">
              Reklamangizga <span className="relative inline-block text-[#6d52ed]">mos auditoriya<svg className="absolute -bottom-2 left-0 h-3 w-full text-[#b6a8ff]" viewBox="0 0 260 12" fill="none" preserveAspectRatio="none"><path d="M3 8C65 2 171 2 257 7" stroke="currentColor" strokeWidth="5" strokeLinecap="round" /></svg></span>
              <br />topish osonroq.
            </h1>
            <p className="mt-7 max-w-[540px] text-[16px] leading-8 text-[#77738b] sm:text-[18px]">
              Biznesingiz uchun Telegram kanallarida reklama joylashtiring. Kanal egalari esa o‘z auditoriyasiga mos takliflarni qabul qilib, kanalini daromad manbaiga aylantirsin.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="/dashboard" className="group inline-flex items-center justify-center gap-3 rounded-full bg-[#6d52ed] px-7 py-4 text-sm font-bold text-white shadow-xl shadow-[#6d52ed]/25 transition hover:-translate-y-1 hover:bg-[#5c43d6]">
                Reklama joylash <Icon name="arrow_forward" className="text-[19px] transition group-hover:translate-x-1" />
              </a>
              <a href="#kanal-egalari" className="inline-flex items-center justify-center gap-2 rounded-full border border-[#e4e0ef] bg-white/80 px-7 py-4 text-sm font-bold text-[#514c68] transition hover:border-[#c9bfff] hover:bg-white">
                Kanalimni qo‘shish <Icon name="north_east" className="text-[17px]" />
              </a>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-semibold text-[#77738b]">
              <span className="inline-flex items-center gap-2"><Icon name="schedule" className="text-[18px] text-[#6d52ed]" /> 5 daqiqada boshlash</span>
              <span className="inline-flex items-center gap-2"><Icon name="smart_toy" className="text-[18px] text-[#6d52ed]" /> Telegram bot orqali</span>
              <span className="inline-flex items-center gap-2"><Icon name="shield_check" className="text-[18px] text-[#6d52ed]" /> Moderatsiya bilan</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[650px] lg:ml-auto">
            <div className="absolute -right-6 top-2 h-32 w-32 rounded-full border border-[#d9d1ff] sm:-right-2 sm:h-44 sm:w-44" />
            <div className="absolute -bottom-9 -left-4 h-36 w-36 rounded-full bg-[#e8e3ff] blur-2xl" />
            <div className="relative overflow-hidden rounded-[2.2rem] bg-[#211b42] p-3 shadow-[0_35px_90px_-38px_rgba(45,29,105,0.55)] sm:p-4">
              <div className="relative min-h-[430px] overflow-hidden rounded-[1.7rem] bg-[#e7e4f5] sm:min-h-[510px]">
                <div role="img" aria-label="Jamoa reklama kampaniyasi ustida ishlamoqda" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(180deg, rgba(24,18,52,0.04) 0%, rgba(24,18,52,0.42) 100%), url('https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1400&q=90')" }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1d173a]/65 via-transparent to-[#1d173a]/5" />
                <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-white/90 px-3 py-2 text-[10px] font-bold text-[#4e4766] shadow-lg backdrop-blur sm:left-7 sm:top-7 sm:text-xs">
                  <span className="h-2 w-2 rounded-full bg-[#70bf64]" /> Marketplace faol
                </div>

                <div className="absolute bottom-5 left-4 right-4 grid grid-cols-[1fr_0.8fr] items-end gap-3 sm:bottom-7 sm:left-7 sm:right-7">
                  <div className="rounded-[1.4rem] border border-white/70 bg-white/95 p-4 shadow-2xl backdrop-blur-xl sm:p-5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#908ba2]">Yangi kampaniya</span>
                      <Icon name="more_horiz" className="text-[19px] text-[#9b96aa]" />
                    </div>
                    <div className="mt-4 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eeeaff] text-[#6d52ed]"><Icon name="campaign" className="text-[22px]" /></div>
                      <div>
                        <p className="text-xs font-extrabold text-[#28233f] sm:text-sm">Brend uchun reklama</p>
                        <p className="mt-0.5 text-[10px] text-[#9691a5]">Telegram post • Rasm + matn</p>
                      </div>
                    </div>
                    <div className="mt-4 rounded-xl bg-[#f6f4fc] p-3">
                      <div className="h-1.5 w-3/4 rounded-full bg-[#ddd8ee]" />
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[#e8e5f1]" />
                      <div className="mt-2 h-1.5 w-2/3 rounded-full bg-[#e8e5f1]" />
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-[#77718b]">Kampaniya holati</span>
                      <span className="rounded-full bg-[#edf8e9] px-2.5 py-1 text-[9px] font-extrabold text-[#4c9545]">Tekshiruvda</span>
                    </div>
                  </div>

                  <div className="mb-4 rounded-[1.4rem] bg-[#6d52ed] p-4 text-white shadow-2xl sm:mb-8 sm:p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Icon name="groups" className="text-[21px]" /></div>
                    <p className="mt-4 text-[10px] font-semibold text-white/65">Mos auditoriya</p>
                    <p className="mt-1 text-lg font-extrabold leading-tight sm:text-2xl">To‘g‘ri kanal. To‘g‘ri vaqt.</p>
                    <div className="mt-4 flex items-center gap-1.5 text-[10px] font-bold text-[#e1dcff]"><Icon name="verified" className="text-[15px]" /> Kanal egasi tasdig‘i bilan</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -left-5 top-[43%] hidden -translate-y-1/2 items-center gap-3 rounded-2xl border border-white/80 bg-white px-4 py-3 shadow-xl shadow-[#292044]/10 sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eff8ea] text-[#5b9d4c]"><Icon name="task_alt" className="text-[23px]" /></span>
              <span><span className="block text-xs font-extrabold text-[#29243d]">Jarayon nazoratda</span><span className="mt-0.5 block text-[10px] text-[#9691a5]">Har bir bosqich aniq</span></span>
            </div>
          </div>
        </section>
      </div>

      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 lg:px-10 lg:pb-24">
        <div className="grid gap-5 rounded-[2rem] border border-[#e9e5f2] bg-white p-6 shadow-[0_20px_70px_-55px_rgba(35,26,74,0.25)] sm:grid-cols-3 sm:p-8">
          <div className="flex items-center gap-4 border-b border-[#efedf5] pb-5 sm:border-b-0 sm:border-r sm:pb-0">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f0edff] text-[#6d52ed]"><Icon name="timer" className="text-[25px]" /></span>
            <span><strong className="block text-[15px] font-extrabold">5 daqiqada boshlang</strong><span className="mt-1 block text-xs text-[#858096]">Kampaniyani tez yaratish</span></span>
          </div>
          <div className="flex items-center gap-4 border-b border-[#efedf5] pb-5 sm:border-b-0 sm:border-r sm:pb-0 sm:pl-7">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eff8ea] text-[#5b9d4c]"><Icon name="hub" className="text-[25px]" /></span>
            <span><strong className="block text-[15px] font-extrabold">Yagona marketplace</strong><span className="mt-1 block text-xs text-[#858096]">Reklamachi va kanal egasi bir joyda</span></span>
          </div>
          <div className="flex items-center gap-4 sm:pl-7">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#fff4e9] text-[#db8c3f]"><Icon name="smart_toy" className="text-[25px]" /></span>
            <span><strong className="block text-[15px] font-extrabold">Telegram bilan qulay</strong><span className="mt-1 block text-xs text-[#858096]">Asosiy amallar bot orqali</span></span>
          </div>
        </div>
      </section>

      <section id="reklama-beruvchi" className="scroll-mt-20 bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6d52ed]">Ikki tomon uchun bitta yechim</span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.055em] text-[#1d1935] sm:text-5xl">Siz reklama berasizmi yoki kanal yuritasizmi?</h2>
            <p className="mt-5 text-[15px] leading-7 text-[#858096]">AdsBot ikkala tomonni ham bir joyga jamlaydi. O‘zingizga kerakli imkoniyatdan foydalaning.</p>
          </div>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <article className="group overflow-hidden rounded-[2rem] border border-[#ebe7f5] bg-[#f8f7fc]">
              <div className="relative h-64 overflow-hidden sm:h-72">
                <div role="img" aria-label="Marketing jamoasi reklama strategiyasini rejalashtirmoqda" className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: "linear-gradient(0deg, rgba(30,23,57,0.35), rgba(30,23,57,0.02)), url('https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1200&q=85')" }} />
                <span className="absolute left-6 top-6 rounded-full bg-white/90 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#6d52ed]">Reklama beruvchilar uchun</span>
                <span className="absolute bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#6d52ed] shadow-lg"><Icon name="ads_click" className="text-[25px]" /></span>
              </div>
              <div className="p-7 sm:p-9">
                <h3 className="text-2xl font-extrabold tracking-[-0.04em] text-[#201b39] sm:text-3xl">Reklamangizni kerakli joyga olib boring.</h3>
                <p className="mt-3 max-w-lg text-sm leading-7 text-[#858096]">Turli kanallarni alohida qidirib, har biriga yozish shart emas. Kampaniyangizni yarating va mos takliflarni bitta joyda ko‘ring.</p>
                <ul className="mt-6 grid gap-3">
                  {advertiserBenefits.map((item) => <li key={item} className="flex items-start gap-3 text-[13px] font-semibold text-[#5f5a73]"><Icon name="check_circle" className="mt-[-1px] text-[18px] text-[#6d52ed]" />{item}</li>)}
                </ul>
                <a href="/dashboard" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#6d52ed] px-6 py-3.5 text-xs font-extrabold text-white transition hover:bg-[#5940d0]">Reklama berishni boshlash <Icon name="arrow_forward" className="text-[17px]" /></a>
              </div>
            </article>

            <article id="kanal-egalari" className="group scroll-mt-20 overflow-hidden rounded-[2rem] border border-[#e3eadf] bg-[#f7faf5]">
              <div className="relative h-64 overflow-hidden sm:h-72">
                <div role="img" aria-label="Kontent yaratuvchi noutbuk orqali kanalini boshqarmoqda" className="absolute inset-0 bg-cover bg-center transition duration-700 group-hover:scale-105" style={{ backgroundImage: "linear-gradient(0deg, rgba(27,48,35,0.38), rgba(27,48,35,0.02)), url('https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=85')" }} />
                <span className="absolute left-6 top-6 rounded-full bg-white/90 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#548d48]">Kanal egalari uchun</span>
                <span className="absolute bottom-6 right-6 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#548d48] shadow-lg"><Icon name="monetization_on" className="text-[25px]" /></span>
              </div>
              <div className="p-7 sm:p-9">
                <h3 className="text-2xl font-extrabold tracking-[-0.04em] text-[#201b39] sm:text-3xl">Kanal auditoriyangiz qiymat yaratsin.</h3>
                <p className="mt-3 max-w-lg text-sm leading-7 text-[#858096]">Kanal yoki guruhingizni qo‘shing. Mavzu va auditoriyangizga mos reklama takliflarini ko‘rib chiqing, ma’qulini o‘zingiz tanlang.</p>
                <ul className="mt-6 grid gap-3">
                  {publisherBenefits.map((item) => <li key={item} className="flex items-start gap-3 text-[13px] font-semibold text-[#5f5a73]"><Icon name="check_circle" className="mt-[-1px] text-[18px] text-[#6aab5b]" />{item}</li>)}
                </ul>
                <a href="/dashboard" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#5d984f] px-6 py-3.5 text-xs font-extrabold text-white transition hover:bg-[#4b843e]">Kanalni ro‘yxatdan o‘tkazish <Icon name="arrow_forward" className="text-[17px]" /></a>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section id="qanday-ishlaydi" className="scroll-mt-20 relative overflow-hidden bg-[#211b42] py-20 text-white sm:py-28">
        <div className="absolute -right-32 -top-40 h-[27rem] w-[27rem] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-24 h-[15rem] w-[15rem] rounded-full border border-white/10" />
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#bdb0ff]">Qanday ishlaydi</span>
              <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.055em] sm:text-5xl">Boshidan oxirigacha — bitta oqimda.</h2>
            </div>
            <p className="max-w-sm text-sm leading-7 text-white/55">Siz kampaniyani yaratasiz, AdsBot esa kerakli bosqichlarni tartib bilan boshqarishga yordam beradi.</p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {steps.map((step) => (
              <article key={step.number} className="rounded-[1.7rem] border border-white/10 bg-white/[0.055] p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.09]">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-extrabold tracking-[0.16em] text-[#9e8eff]">{step.number}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7661e9]/20 text-[#c2b8ff]"><Icon name={step.icon} className="text-[23px]" /></span>
                </div>
                <h3 className="mt-9 text-lg font-extrabold tracking-[-0.025em]">{step.title}</h3>
                <p className="mt-3 text-[13px] leading-6 text-white/55">{step.description}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-[1.7rem] border border-white/10 bg-white/[0.06] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#c5f28f] text-[#26391e]"><Icon name="rocket_launch" className="text-[25px]" /></span>
              <span><strong className="block text-base font-extrabold">Birinchi kampaniyangizni bugun boshlang.</strong><span className="mt-1 block text-xs text-white/55">Ro‘yxatdan o‘ting va AdsBot imkoniyatlarini ko‘ring.</span></span>
            </div>
            <a href="/dashboard" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#c5f28f] px-6 py-3.5 text-xs font-extrabold text-[#26391e] transition hover:bg-[#d5ffa7]">Kabinetingizga o‘ting <Icon name="arrow_forward" className="text-[17px]" /></a>
          </div>
        </div>
      </section>

      <section className="bg-[#f7f7fb] py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:px-10">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6d52ed]">Nega AdsBot?</span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.055em] text-[#1d1935] sm:text-5xl">Reklama jarayoni sizni charchatmasin.</h2>
            <p className="mt-5 max-w-xl text-[15px] leading-8 text-[#858096]">Telegramda reklama berish uchun kanal qidirish, admin bilan bog‘lanish va yozishmalarni kuzatish ko‘p vaqt olishi mumkin. AdsBot bu jarayonlarni yagona tartibga soladi.</p>
            <a href="/dashboard" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#6d52ed] px-6 py-3.5 text-xs font-extrabold text-white transition hover:bg-[#5940d0]">Platformani sinab ko‘rish <Icon name="arrow_forward" className="text-[17px]" /></a>
          </div>
          <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-[#ddd7f1] shadow-[0_30px_80px_-50px_rgba(47,34,103,0.45)]">
            <div role="img" aria-label="Raqamli reklama ustida hamkorlik qilayotgan mutaxassislar" className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "linear-gradient(90deg, rgba(28,22,57,0.18), rgba(28,22,57,0.02)), url('https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=85')" }} />
            <div className="absolute bottom-5 left-5 right-5 rounded-[1.5rem] border border-white/70 bg-white/95 p-5 shadow-2xl backdrop-blur sm:bottom-7 sm:left-7 sm:right-auto sm:w-[310px]">
              <div className="flex items-center justify-between"><span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#8c879d]">AdsBot orqali</span><Icon name="auto_awesome" className="text-[20px] text-[#6d52ed]" /></div>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-xl bg-[#f2efff] p-3"><Icon name="storefront" className="text-[20px] text-[#6d52ed]" /><p className="mt-2 text-[11px] font-extrabold text-[#39334f]">Brendlar</p></div>
                <div className="rounded-xl bg-[#eff8ea] p-3"><Icon name="groups" className="text-[20px] text-[#5b9d4c]" /><p className="mt-2 text-[11px] font-extrabold text-[#39334f]">Kanal egalari</p></div>
              </div>
              <div className="mt-3 flex items-center gap-2 text-[10px] font-bold text-[#77718b]"><Icon name="sync_alt" className="text-[17px] text-[#6d52ed]" /> Bitta marketplace’da uchrashadi</div>
            </div>
          </div>
        </div>
      </section>

      <section id="savollar" className="scroll-mt-20 bg-white py-20 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#6d52ed]">Savollaringiz bormi?</span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-[-0.055em] text-[#1d1935] sm:text-5xl">Ko‘p so‘raladigan savollar.</h2>
            <p className="mt-5 text-sm leading-7 text-[#858096]">Platforma qanday ishlashi haqida eng muhim ma’lumotlar.</p>
          </div>
          <div className="divide-y divide-[#efedf5] border-y border-[#efedf5]">
            {faqs.map((faq, index) => (
              <details key={faq.question} className="group py-5" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-[15px] font-extrabold text-[#302b47] marker:content-none">
                  {faq.question}
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f2efff] text-[#6d52ed] transition group-open:rotate-45"><Icon name="add" className="text-[20px]" /></span>
                </summary>
                <p className="max-w-2xl pt-4 pr-10 text-[13px] leading-7 text-[#858096]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#211b42] px-5 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-[2rem] bg-[#6d52ed] px-7 py-10 text-white sm:px-12 sm:py-14 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/65">Keyingi qadam sizdan</span>
            <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-[-0.055em] sm:text-4xl">Yaxshi reklama to‘g‘ri auditoriyadan boshlanadi.</h2>
            <p className="mt-4 text-sm leading-7 text-white/75">AdsBot’ga qo‘shiling va Telegram reklama jarayonini bir joydan boshqaring.</p>
          </div>
          <a href="/dashboard" className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-4 text-sm font-extrabold text-[#5a43d2] shadow-xl transition hover:-translate-y-1 hover:bg-[#f3f0ff]">Boshlash <Icon name="arrow_forward" className="text-[19px]" /></a>
        </div>
      </section>

      <footer className="bg-[#211b42] px-5 pb-8 text-white/50 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-white/10 pt-7 sm:flex-row sm:items-center sm:justify-between">
          <Link href="/" className="flex items-center gap-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6d52ed]"><Icon name="campaign" className="text-[21px]" /></span>
            <span className="text-base font-extrabold tracking-[-0.06em]">adsbot</span>
          </Link>
          <p className="text-xs">© 2026 AdsBot. Telegram reklama marketplace.</p>
          <div className="flex items-center gap-5 text-xs font-semibold">
            <a href="/login" className="transition hover:text-white">Kirish</a>
            <a href="/dashboard" className="transition hover:text-white">Shaxsiy kabinet</a>
          </div>
        </div>
      </footer>
    </main>
  );
}
