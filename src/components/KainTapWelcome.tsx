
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
    <main className="min-h-screen w-full overflow-x-hidden bg-[#F0E8DC] p-3 font-['Poppins',sans-serif] text-[#2D2A26] sm:p-5 lg:p-8">

      <section className="mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1640px] grid-cols-1 gap-4 rounded-[20px] bg-[#F9F5EF] p-3 sm:min-h-[calc(100vh-2.5rem)] sm:gap-5 sm:p-5 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(320px,558px)] lg:gap-7 lg:p-8 xl:p-10">

        {/* LEFT: WELCOME SECTION */}
        <div className="flex min-h-[500px] flex-col justify-between rounded-[18px] bg-white/55 px-5 py-8 sm:min-h-[580px] sm:px-8 sm:py-10 md:min-h-[480px] md:px-10 lg:min-h-[850px] lg:rounded-[20px] lg:px-[clamp(2rem,5vw,90px)] lg:py-[clamp(3rem,8vh,100px)]">

          <div>
           <div className="flex items-center justify-between gap-3">
  <div className="text-[25px] font-normal sm:text-[30px] lg:text-[32px]">
    KainTap
  </div>

  <button
    type="button"
    onClick={onAdminLogin}
    className="flex items-center gap-2 rounded-xl border border-[#DED4C8] bg-white px-3 py-2 text-xs font-semibold text-[#51483F] transition hover:border-[#C73E1D] hover:text-[#C73E1D] sm:text-sm"
  >
    <ShieldCheck size={17} />
    Admin
  </button>
</div>

            <div className="mt-16 sm:mt-20 md:mt-16 lg:mt-[clamp(5rem,10vh,115px)]">

              <h1 className="text-[clamp(2.8rem,8vw,5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
                Welcome to
                <br />
                KainTap
              </h1>

              <p className="mt-5 max-w-[620px] text-base font-light leading-relaxed sm:mt-7 sm:text-xl lg:mt-8 lg:text-2xl">
                Tap start, enter your Student ID and pick your meal.
              </p>

              <button
                onClick={onStartOrder}
                className="mt-7 flex min-h-[62px] w-full max-w-[307px] items-center justify-center rounded-[18px] bg-[#C73E1D] px-7 py-4 text-lg font-semibold text-[#FBF7F0] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-[#ad3519] hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#C73E1D]/25 active:scale-[0.98] sm:mt-9 sm:min-h-[76px] sm:text-xl lg:mt-10 lg:min-h-[90px] lg:text-[26px]">
                Start Order
              </button>

            </div>
          </div>

          {/* FOOD ICONS */}
          <div className="mt-14 flex flex-wrap items-center justify-center gap-3 sm:mt-16 sm:justify-start sm:gap-4 lg:gap-[22px]">

            {foodIcons.map(({ Icon, color }, index) => (
              <div
                key={index}
                className={`flex h-[58px] w-[58px] items-center justify-center rounded-full bg-gradient-to-br ${color} sm:h-[76px] sm:w-[76px] lg:h-[104px] lg:w-[104px]`}
              >
                <Icon className="h-7 w-7 stroke-[1.8] sm:h-9 sm:w-9 lg:h-11 lg:w-11" />
              </div>
            ))}

          </div>
        </div>

        {/* RIGHT: INFORMATION CARDS */}
        <aside className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:min-h-[850px] lg:grid-cols-1 lg:grid-rows-[minmax(300px,1.7fr)_minmax(190px,1fr)_minmax(190px,1fr)] lg:gap-5">

          {/* REWARDS CARD */}
          <article className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#2D2A26] p-6 text-white sm:col-span-2 sm:min-h-[280px] sm:p-8 lg:col-span-1 lg:min-h-[300px] lg:rounded-[25px] lg:p-9">

            <div className="relative z-10">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 sm:h-14 sm:w-14">
                <Gift className="h-7 w-7 sm:h-8 sm:w-8" />
              </div>

              <h2 className="max-w-[330px] text-[28px] font-semibold leading-[1.08] sm:text-[36px] lg:text-[40px]">
                Earn points on every order
              </h2>
            </div>

            <div className="relative z-10 mt-7 flex items-end justify-between gap-3">
              <p className="text-base leading-relaxed sm:text-xl lg:text-2xl">
                Redeem them for free items.
              </p>

              <div className="hidden h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#C73E1D] sm:flex lg:h-24 lg:w-24">
                <Gift className="h-10 w-10 lg:h-12 lg:w-12" />
              </div>
            </div>

            <div className="pointer-events-none absolute -right-12 top-24 h-56 w-56 rounded-full border-[28px] border-white/[0.04]" />
          </article>

          {/* BALANCE CARD */}
          <button
            onClick={onCheckBalance}
            className="group flex min-h-[155px] flex-col items-start justify-between rounded-[22px] bg-[#D3E5CC] p-6 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-[#A5C99C]/60 active:scale-[0.98] sm:min-h-[175px] sm:p-7 lg:min-h-[190px] lg:rounded-[25px] lg:p-9"
          >
            <div className="flex w-full items-start justify-between gap-3">
              <h2 className="text-xl font-semibold leading-tight sm:text-2xl lg:text-[32px]">
                Check your balance
              </h2>

              <Wallet className="mt-1 h-7 w-7 shrink-0 transition-transform group-hover:scale-110 sm:h-8 sm:w-8" />
            </div>

            <span className="mt-5 text-sm sm:text-base lg:text-xl">
              View it anytime
            </span>
          </button>

          {/* MENU CARD */}
          <article className="flex min-h-[155px] flex-col justify-between rounded-[22px] bg-[#FFD5C6] p-6 sm:min-h-[175px] sm:p-7 lg:min-h-[190px] lg:rounded-[25px] lg:p-9">

            <div className="flex items-start justify-between gap-3">
              <h2 className="text-xl font-semibold leading-tight sm:text-2xl lg:text-[32px]">
                28+ menu items
              </h2>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/40 sm:h-12 sm:w-12">
                <Utensils className="h-6 w-6 sm:h-7 sm:w-7" />
              </div>
            </div>

            <p className="mt-5 text-sm sm:text-base lg:text-xl">
              Meals, snacks, drinks
            </p>

          </article>

        </aside>

      </section>
    </main>
  );
}
