
import {
  CakeSlice,
  Coffee,
  Gift,
  Pizza,
  Soup,
  Utensils,
  Wallet,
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
};

export default function KainTapWelcome({
  onStartOrder,
  onCheckBalance,
}: KainTapWelcomeProps) {
  return (
    <main className="min-h-screen w-full bg-[#F0E8DC] p-3 sm:p-6 lg:p-8 font-['Poppins',sans-serif] text-[#2D2A26]">
      <section className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1640px] grid-cols-1 gap-5 rounded-[20px] bg-[#F9F5EF] p-4 sm:min-h-[calc(100vh-3rem)] sm:p-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,558px)] lg:gap-7 lg:p-10">

        {/* LEFT: WELCOME SECTION */}
        <div className="flex min-h-[650px] flex-col justify-between rounded-[20px] bg-white/55 px-6 py-10 sm:px-10 lg:min-h-[850px] lg:px-[clamp(2rem,7vw,120px)] lg:py-[clamp(3rem,8vh,100px)]">

          <div>
            <div className="text-[28px] font-normal sm:text-[32px]">
              KainTap
            </div>

            <div className="mt-16 sm:mt-20 lg:mt-[clamp(5rem,10vh,115px)]">
              <h1 className="text-[clamp(3.25rem,6vw,5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
                Welcome to
                <br />
                KainTap
              </h1>

              <p className="mt-8 max-w-[620px] text-base font-light leading-relaxed sm:text-xl lg:text-2xl">
                Tap start, enter your Student ID and pick your meal.
              </p>

              <button
                onClick={onStartOrder}
                className="mt-10 flex min-h-[76px] min-w-[250px] items-center justify-center rounded-[22px] bg-[#C73E1D] px-9 py-4 text-xl font-semibold text-[#FBF7F0] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#ad3519] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#C73E1D]/25 sm:min-h-[90px] sm:min-w-[307px] sm:text-[26px]"
              >
                Start Order
              </button>
            </div>
          </div>

          {/* FOOD ICONS */}
          <div className="mt-16 flex flex-wrap items-center gap-4 sm:gap-5 lg:gap-[22px]">
            {foodIcons.map(({ Icon, color }, index) => (
              <div
                key={index}
                className={`flex h-[76px] w-[76px] items-center justify-center rounded-full bg-gradient-to-br ${color} sm:h-[92px] sm:w-[92px] lg:h-[104px] lg:w-[104px]`}
              >
                <Icon className="h-9 w-9 stroke-[1.8] sm:h-11 sm:w-11" />
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: INFORMATION CARDS */}
        <aside className="grid grid-rows-[minmax(300px,1.7fr)_minmax(190px,1fr)_minmax(190px,1fr)] gap-5 lg:min-h-[850px]">

          {/* REWARDS CARD */}
          <article className="relative flex min-h-[300px] flex-col justify-between overflow-hidden rounded-[25px] bg-[#2D2A26] p-7 text-white sm:p-9">
            <div className="relative z-10">
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                <Gift className="h-8 w-8" />
              </div>

              <h2 className="max-w-[330px] text-3xl font-semibold leading-[1.08] sm:text-[40px]">
                Earn points on every order
              </h2>
            </div>

            <div className="relative z-10 flex items-end justify-between gap-4">
              <p className="text-lg leading-relaxed sm:text-2xl">
                Redeem them for free items.
              </p>

              <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[#C73E1D] sm:flex">
                <Gift className="h-12 w-12" />
              </div>
            </div>

            <div className="pointer-events-none absolute -right-12 top-24 h-56 w-56 rounded-full border-[28px] border-white/[0.04]" />
          </article>

          {/* BALANCE CARD */}
          <button
            onClick={onCheckBalance}
            className="group flex min-h-[190px] flex-col items-start justify-between rounded-[25px] bg-[#D3E5CC] p-7 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#A5C99C]/60 sm:p-9"
          >
            <div className="flex w-full items-start justify-between gap-4">
              <h2 className="text-2xl font-semibold leading-tight sm:text-[32px]">
                Check your balance
              </h2>

              <Wallet className="mt-1 h-8 w-8 shrink-0 transition-transform group-hover:scale-110" />
            </div>

            <span className="text-base sm:text-xl">
              View it anytime
            </span>
          </button>

          {/* MENU CARD */}
          <article className="flex min-h-[190px] flex-col justify-between rounded-[25px] bg-[#FFD5C6] p-7 sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-2xl font-semibold leading-tight sm:text-[32px]">
                28+ menu items
              </h2>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/40">
                <Utensils className="h-7 w-7" />
              </div>
            </div>

            <p className="text-base sm:text-xl">
              Meals, snacks, drinks
            </p>
          </article>

        </aside>
      </section>
    </main>
  );
}