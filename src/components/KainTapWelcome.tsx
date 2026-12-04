
import {
  CakeSlice,
  Coffee,
  Gift,
  Pizza,
  Soup,
  Utensils,
  Wallet,
  ShieldCheck,
} from "lucide-react";

const foodIcons = [
  { Icon: Pizza, color: "from-[#EFE3CC] to-[#DCC9A4]" },
  { Icon: Soup, color: "from-[#D3E5CC] to-[#A5C99C]" },
  { Icon: Utensils, color: "from-[#E8EEB8] to-[#C9D970]" },
  { Icon: CakeSlice, color: "from-[#FFD5C6] to-[#F5A38A]" },
  { Icon: Coffee, color: "from-[#FFD5C6] to-[#F6CC5E]" },
];

type KainTapWelcomeProps = {
  onStartOrder?: () => void;
  onCheckBalance?: () => void;
  onAdminLogin?: () => void;
};

export default function KainTapWelcome({
  onStartOrder,
  onCheckBalance,
  onAdminLogin,
}: KainTapWelcomeProps) {
  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F0E8DC] p-2 font-['Poppins',sans-serif] text-[#2D2A26] sm:p-3 lg:h-screen lg:overflow-y-auto lg:p-4">

      <section className="mx-auto grid min-h-[calc(100vh-1rem)] max-w-[1640px] grid-cols-1 gap-3 rounded-[18px] bg-[#F9F5EF] p-3 sm:min-h-[calc(100vh-1.5rem)] sm:gap-4 sm:p-4 lg:min-h-[calc(100vh-2rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)] lg:gap-4 lg:p-5 xl:gap-5 xl:p-6">

        {/* LEFT: WELCOME SECTION */}
        <div className="flex min-h-[460px] flex-col justify-between rounded-[16px] bg-white/55 p-5 sm:min-h-[480px] sm:p-7 md:p-8 lg:min-h-[calc(100vh-4.5rem)] lg:p-7 xl:p-10">

          <div>
            {/* HEADER */}
            <div className="flex items-center justify-between gap-3">
              <div className="text-[25px] font-normal sm:text-[28px] lg:text-[26px] xl:text-[30px]">
                KainTap
              </div>

              <button
                type="button"
                onClick={onAdminLogin}
                className="flex items-center gap-2 rounded-xl border border-[#DED4C8] bg-white px-3 py-2 text-xs font-semibold text-[#51483F] transition hover:border-[#C73E1D] hover:text-[#C73E1D] sm:px-4 sm:text-sm"
              >
                <ShieldCheck size={17} />
                Admin
              </button>
            </div>

            {/* MAIN WELCOME CONTENT */}
            <div className="mt-12 sm:mt-16 lg:mt-[clamp(2rem,7vh,5rem)]">

              <h1 className="text-[clamp(2.7rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
                Welcome to
                <br />
                KainTap
              </h1>

              <p className="mt-5 max-w-[580px] text-base font-light leading-relaxed sm:text-lg lg:mt-6 lg:text-xl xl:text-2xl">
                Tap start, enter your Student ID and pick your meal.
              </p>

              <button
                type="button"
                onClick={onStartOrder}
                className="mt-7 flex min-h-[58px] w-full max-w-[290px] items-center justify-center rounded-[16px] bg-[#C73E1D] px-7 py-4 text-lg font-semibold text-[#FBF7F0] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#ad3519] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#C73E1D]/25 active:scale-[0.98] sm:mt-8 sm:min-h-[68px] sm:text-xl lg:mt-8 lg:min-h-[72px] xl:text-2xl"
              >
                Start Order
              </button>

            </div>
          </div>

          {/* FOOD ICONS */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3 sm:mt-14 sm:justify-start sm:gap-4 lg:mt-5 lg:gap-3 xl:gap-4">

            {foodIcons.map(({ Icon, color }, index) => (
              <div
                key={index}
                className={`flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br ${color} sm:h-[66px] sm:w-[66px] lg:h-[58px] lg:w-[58px] xl:h-[76px] xl:w-[76px]`}
              >
                <Icon className="h-6 w-6 stroke-[1.8] sm:h-8 sm:w-8 lg:h-7 lg:w-7 xl:h-9 xl:w-9" />
              </div>
            ))}

          </div>
        </div>

        {/* RIGHT: INFORMATION CARDS */}
        <aside className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-1 lg:grid-rows-[1.5fr_1fr_1fr] lg:gap-4">

          {/* REWARDS CARD */}
          <article className="relative flex min-h-[240px] flex-col justify-between overflow-hidden rounded-[20px] bg-[#2D2A26] p-6 text-white sm:col-span-2 sm:min-h-[260px] sm:p-7 lg:col-span-1 lg:min-h-[260px] lg:p-6 xl:p-8">

            <div className="relative z-10">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 sm:h-12 sm:w-12">
                <Gift className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>

              <h2 className="max-w-[330px] text-[27px] font-semibold leading-[1.08] sm:text-[32px] lg:text-[clamp(1.6rem,2.5vw,2.5rem)]">
                Earn points on every order
              </h2>
            </div>

            <div className="relative z-10 mt-6 flex items-end justify-between gap-3">
              <p className="text-sm leading-relaxed sm:text-lg lg:text-base xl:text-xl">
                Redeem them for free items.
              </p>

              <div className="hidden h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#C73E1D] sm:flex lg:h-16 lg:w-16 xl:h-20 xl:w-20">
                <Gift className="h-8 w-8 xl:h-10 xl:w-10" />
              </div>
            </div>

            <div className="pointer-events-none absolute -right-12 top-20 h-48 w-48 rounded-full border-[24px] border-white/[0.04]" />
          </article>

          {/* BALANCE CARD */}
          <button
            type="button"
            onClick={onCheckBalance}
            className="group flex min-h-[145px] flex-col items-start justify-between rounded-[20px] bg-[#D3E5CC] p-6 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#A5C99C]/60 active:scale-[0.98] sm:min-h-[165px] sm:p-7 lg:min-h-[145px] lg:p-6 xl:p-8"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <h2 className="text-xl font-semibold leading-tight sm:text-2xl lg:text-xl xl:text-[26px]">
                Check your balance
              </h2>

              <Wallet className="mt-1 h-7 w-7 shrink-0 transition-transform group-hover:scale-110 sm:h-8 sm:w-8" />
            </div>

            <span className="mt-5 text-sm sm:text-base lg:text-sm xl:text-base">
              View it anytime
            </span>
          </button>

          {/* MENU CARD */}
          <article className="flex min-h-[145px] flex-col justify-between rounded-[20px] bg-[#FFD5C6] p-6 sm:min-h-[165px] sm:p-7 lg:min-h-[145px] lg:p-6 xl:p-8">

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold leading-tight sm:text-2xl lg:text-xl xl:text-[26px]">
                28+ menu items
              </h2>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/40 sm:h-12 sm:w-12">
                <Utensils className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>

            <p className="mt-5 text-sm sm:text-base lg:text-sm xl:text-base">
              Meals, snacks, drinks
            </p>

          </article>

        </aside>

      </section>
    </main>
  );
}
