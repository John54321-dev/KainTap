
import { useEffect, useMemo, useState } from "react";
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  Star,
  Search,
  ShoppingBag,
  PlusCircle,
  Utensils,
  CakeSlice,
  Drumstick,
  Soup,
  CupSoda,
  X,
  Minus,
  Plus,
  Trash2,
  Wallet,
  UserRound,
  ChevronRight,
  Pizza,
  Gift,
  Coffee,
  Salad,
  CheckCircle2,
  History,
  Pencil,
  Save,
  Loader2,
} from "lucide-react";
import {
  getStudentProfile,
  updateStudentName,
  type StudentProfile,
} from "../services/studentVerification";
type Props = {
  studentId: string;
  onLogout: () => void;
};

type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: string;
  imageUrl?: string;
  icon: "cake" | "meal" | "ramen" | "drink";
};

type ModalType =
  | "cart"
  | "balance"
  | "orders"
  | "profile"
  | null;
type TabType = "Home" | "Menu" | "Checkout" | "Rewards";

type Reward = {
  id: number;
  name: string;
  description: string;
  points: number;
  icon: "drink" | "snack" | "meal";
  background: string;
};

const menuItems: MenuItem[] = [
  {
    id: 1,
    name: "Blueberry Cheesecake",
    price: 150,
    category: "Desserts",
    imageUrl: "",
    icon: "cake",
  },
  {
    id: 2,
    name: "Chicken Adobo",
    price: 100,
    category: "Meals",
    imageUrl: "",
    icon: "meal",
  },
  {
    id: 3,
    name: "Ramen Mamen",
    price: 100,
    category: "Meals",
    imageUrl: "",
    icon: "ramen",
  },
  {
    id: 4,
    name: "Sisigsilog",
    price: 100,
    category: "Meals",
    imageUrl: "",
    icon: "meal",
  },
  {
    id: 5,
    name: "French Fries",
    price: 50,
    category: "Snacks",
    imageUrl: "",
    icon: "meal",
  },
  {
    id: 6,
    name: "Iced Drink",
    price: 70,
    category: "Drinks",
    imageUrl: "",
    icon: "drink",
  },
];

const recentOrders = [
  { id: 1, name: "Sisigsilog", price: 100 },
  { id: 2, name: "Pizza", price: 70 },
  { id: 3, name: "French Fries", price: 50 },
];

const recentActivity = [
  { id: 1, name: "Order #1", amount: "-₱160.00", points: "-16 pts" },
  { id: 2, name: "Points earned", amount: "", points: "+16 pts" },
  { id: 3, name: "Free drink", amount: "", points: "-100 pts" },
];

const rewards: Reward[] = [
  {
    id: 1,
    name: "Free Drink",
    description: "Redeem a free drink",
    points: 100,
    icon: "drink",
    background: "bg-[#EFE3CC]",
  },
  {
    id: 2,
    name: "Free Snack",
    description: "Redeem a free snack",
    points: 150,
    icon: "snack",
    background: "bg-[#D3E5CC]",
  },
  {
    id: 3,
    name: "₱50 off meal",
    description: "Get ₱50 off your meal",
    points: 200,
    icon: "meal",
    background: "bg-[#DCC9A4]",
  },
];

const categories = [
  { name: "All", icon: LayoutGrid },
  { name: "Burgers", icon: Utensils },
  { name: "Meals", icon: Drumstick },
  { name: "Snacks", icon: Pizza },
  { name: "Drinks", icon: CupSoda },
  { name: "Desserts", icon: CakeSlice },
];

function FoodImage({
  item,
  className = "",
}: {
  item: MenuItem;
  className?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const Icon =
    item.icon === "cake"
      ? CakeSlice
      : item.icon === "ramen"
      ? Soup
      : item.icon === "drink"
      ? CupSoda
      : Drumstick;

  const background =
    item.icon === "cake"
      ? "bg-[#DCC9A4]"
      : item.icon === "ramen"
      ? "bg-[#FFD5C6]"
      : item.icon === "drink"
      ? "bg-[#A5C99C]"
      : "bg-[#EFE3CC]";

  if (item.imageUrl && !imageFailed) {
    return (
      <div className={`overflow-hidden ${className}`}>
        <img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center justify-center ${background} ${className}`}
    >
      <Icon size={42} strokeWidth={1.6} className="text-[#2D2A26]" />
    </div>
  );
}

function RewardIcon({ type }: { type: Reward["icon"] }) {
  if (type === "drink") return <CupSoda size={28} strokeWidth={1.5} />;
  if (type === "snack") return <Salad size={28} strokeWidth={1.5} />;
  return <Soup size={28} strokeWidth={1.5} />;
}

export default function KainTapDashboard({
  studentId,
  onLogout,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabType>("Menu");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [cart, setCart] = useState<Record<number, number>>({});
  const [modal, setModal] = useState<ModalType>(null);
  const [notice, setNotice] = useState("");

  const [balance, setBalance] = useState(250);
  const [points, setPoints] = useState(120);
  const [redeemedRewards, setRedeemedRewards] = useState<number[]>([]);
  const [studentProfile, setStudentProfile] =
  useState<StudentProfile | null>(null);

const [profileLoading, setProfileLoading] = useState(false);
const [profileSaving, setProfileSaving] = useState(false);
const [profileError, setProfileError] = useState("");

const [nameDraft, setNameDraft] = useState("");

const [isEditingProfile, setIsEditingProfile] = useState(false);

// Get the student's profile from the backend.
useEffect(() => {
  let cancelled = false;

  const loadProfile = async () => {
    if (!studentId) {
      setStudentProfile(null);
      return;
    }

    setProfileLoading(true);
    setProfileError("");

    try {
      const profile = await getStudentProfile(studentId);

      if (cancelled) return;

      setStudentProfile(profile);
      setNameDraft(profile.fullName || "");
    } catch (error) {
      if (cancelled) return;

      setProfileError(
        error instanceof Error
          ? error.message
          : "Unable to load student profile."
      );
    } finally {
      if (!cancelled) {
        setProfileLoading(false);
      }
    }
  };

  void loadProfile();

  return () => {
    cancelled = true;
  };
}, [studentId]);

// Display the student's first name in dashboard greetings.
const displayName =
  studentProfile?.fullName?.trim() || "Student";

const firstName =
  displayName === "Student"
    ? "Student"
    : displayName.split(/\s+/)[0];

    const saveStudentProfile = async () => {
  if (!studentId) {
    setProfileError("Guest accounts cannot edit student profiles.");
    return;
  }

  const normalizedName = nameDraft.trim().replace(/\s+/g, " ");

  if (normalizedName.length < 2) {
    setProfileError("Please enter your complete name.");
    return;
  }

  if (normalizedName.length > 100) {
    setProfileError("Your name cannot exceed 100 characters.");
    return;
  }

  setProfileSaving(true);
  setProfileError("");

  try {
    const updatedProfile = await updateStudentName(
      studentId,
      normalizedName
    );

    setStudentProfile(updatedProfile);
    setNameDraft(updatedProfile.fullName);
    setIsEditingProfile(false);

    setNotice("Your name was updated successfully!");
  } catch (error) {
    setProfileError(
      error instanceof Error
        ? error.message
        : "Unable to update your name."
    );
  } finally {
    setProfileSaving(false);
  }
};


  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch = item.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        activeCategory === "All" ||
        item.category === activeCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, activeCategory]);

  const cartItems = menuItems.filter(
    (item) => (cart[item.id] || 0) > 0
  );

  const cartCount = Object.values(cart).reduce(
    (sum, quantity) => sum + quantity,
    0
  );

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.price * cart[item.id],
    0
  );

  const addItem = (id: number) => {
    setCart((current) => ({
      ...current,
      [id]: (current[id] || 0) + 1,
    }));
    setNotice("Item added to your order.");
  };

  const changeQuantity = (id: number, amount: number) => {
    setCart((current) => {
      const next = { ...current };
      next[id] = Math.max(0, (next[id] || 0) + amount);

      if (next[id] === 0) delete next[id];

      return next;
    });
  };

  const removeItem = (id: number) => {
    setCart((current) => {
      const next = { ...current };
      delete next[id];
      return next;
    });
  };

  const placeOrder = () => {
    if (cartCount === 0) {
      setNotice("Your order is empty.");
      return;
    }

    if (cartTotal > balance) {
      setNotice("Insufficient account balance.");
      return;
    }

    setBalance((prev) => prev - cartTotal);
    setPoints((prev) => prev + Math.floor(cartTotal / 10));
    setCart({});
    setModal(null);
    setActiveTab("Home");
    setNotice("Your order has been placed successfully!");
  };

  const reorder = (name: string) => {
    const item = menuItems.find(
      (product) => product.name === name
    );

    if (item) {
      addItem(item.id);
      setActiveTab("Menu");
    } else {
      setNotice(`${name} is currently unavailable.`);
    }
  };

  const openTab = (name: TabType) => {
    setActiveTab(name);
    setModal(null);
  };

  const redeemReward = (reward: Reward) => {
    if (redeemedRewards.includes(reward.id)) {
      setNotice("You have already redeemed this reward.");
      return;
    }

    if (points < reward.points) {
      setNotice("You do not have enough reward points.");
      return;
    }

    setPoints((current) => current - reward.points);
    setRedeemedRewards((current) => [...current, reward.id]);
    setNotice(`${reward.name} redeemed successfully!`);
  };

  const navItems: {
    name: TabType;
    icon: typeof Home;
  }[] = [
    { name: "Home", icon: Home },
    { name: "Menu", icon: LayoutGrid },
    { name: "Checkout", icon: ShoppingCart },
    { name: "Rewards", icon: Star },
  ];

  return (
    <main className="min-h-screen bg-[#F0E8DC] p-3 font-['Poppins',sans-serif] text-[#2D2A26] sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-[1640px] gap-4 rounded-[20px] bg-[#F9F5EF] p-4 sm:p-6 lg:grid-cols-[245px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_300px]">

        {/* SIDEBAR */}

        <aside className="flex flex-col rounded-[20px] bg-white/55 p-4 sm:p-5">
          <div className="flex items-center justify-center">
            <div className="flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[#F6CC5E] text-2xl font-bold">
              MR
            </div>
          </div>

          <div className="mt-3 text-center">
  <h2 className="text-sm font-semibold">
    {profileLoading
      ? "Loading profile..."
      : displayName}
  </h2>

  <p className="mt-1 break-all text-[10px] opacity-50">
    {studentId || "Guest Student"}
  </p>

  {studentId && (
    <button
      type="button"
      onClick={() => {
        setNameDraft(studentProfile?.fullName || "");
        setProfileError("");
        setIsEditingProfile(true);
        setModal("profile");
      }}
      className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#EFE3CC] px-3 py-2 text-xs font-semibold transition hover:bg-[#DCC9A4]"
    >
      <Pencil size={13} />
      Edit Profile
    </button>
  )}
</div>

          <nav className="mt-8 space-y-3">
            {navItems.map(({ name, icon: Icon }) => (
              <button
                key={name}
                onClick={() => openTab(name)}
                className={`flex w-full items-center gap-3 rounded-[15px] px-3 py-3 text-left transition ${
                  activeTab === name
                    ? "bg-[#C73E1D] font-semibold text-white"
                    : "hover:bg-[#EFE3CC]"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    activeTab === name
                      ? "bg-white/20"
                      : "bg-white/80"
                  }`}
                >
                  <Icon size={19} />
                </span>

                <span className="text-sm">{name}</span>

                {name === "Checkout" && cartCount > 0 && (
                  <span className="ml-auto rounded-full bg-white px-2 py-1 text-xs font-bold text-[#C73E1D]">
                    {cartCount}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div className="relative mt-10 overflow-hidden rounded-[18px] bg-[#A5C99C] p-4">
            <Star size={25} />
            <h3 className="mt-4 text-sm font-bold">Earn Points</h3>
            <p className="mt-2 text-xs">
              Every order adds reward points.
            </p>
            <p className="mt-3 text-xl font-bold">{points} pts.</p>
            <Star
              size={65}
              className="absolute -bottom-4 -right-3 rotate-12 text-white/30"
            />
          </div>

          <button
            onClick={onLogout}
            className="mt-auto pt-8 text-sm font-medium text-[#C73E1D] hover:underline"
          >
            Switch account / Logout
          </button>
        </aside>

        {/* MAIN CONTENT */}

        <section className="min-w-0 rounded-[20px] bg-white/55 p-4 sm:p-6">

          {/* HOME PAGE */}

          {activeTab === "Home" && (
            <div>
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs opacity-60">Home</p>
                  <h1 className="mt-2 text-2xl font-bold">
                    Welcome back, {firstName}!
                  </h1>
                  <p className="mt-1 text-sm opacity-70">
                    What would you like to eat today?
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setModal("balance")}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#DCC9A4]"
                  >
                    <Search size={19} />
                  </button>
                  <button
                    onClick={() => setModal("cart")}
                    className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#2D2A26] text-white"
                  >
                    <ShoppingCart size={19} />
                    {cartCount > 0 && (
                      <span className="absolute -right-2 -top-2 rounded-full bg-[#C73E1D] px-2 py-1 text-[10px] font-bold text-white">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>
              </header>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#EFE3CC] p-5">
                <div>
                  <h2 className="text-xl font-bold">
                    Hungry? Start your order
                  </h2>
                  <p className="mt-1 text-sm opacity-60">
                    Find something delicious today.
                  </p>
                  <button
                    onClick={() => setActiveTab("Menu")}
                    className="mt-3 rounded-xl bg-[#C73E1D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#AD3519]"
                  >
                    Browse Menu
                  </button>
                </div>

                <div className="flex gap-2">
                  {[Soup, Utensils, CakeSlice, CupSoda].map(
                    (Icon, index) => (
                      <span
                        key={index}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-white"
                      >
                        <Icon size={23} />
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  onClick={() => setModal("balance")}
                  className="rounded-[17px] bg-[#D3E5CC] p-4 text-left"
                >
                  <p className="text-xs">Account Balance</p>
                  <p className="mt-2 text-2xl font-bold">
                    ₱{balance.toFixed(2)}
                  </p>
                </button>

                <button
                  onClick={() => setActiveTab("Rewards")}
                  className="rounded-[17px] bg-[#FFD5C6] p-4 text-left"
                >
                  <p className="text-xs">Reward points</p>
                  <p className="mt-2 text-2xl font-bold">
                    {points} pts.
                  </p>
                </button>
              </div>

              <div className="mt-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Popular today</h2>
                  <button
                    onClick={() => setActiveTab("Menu")}
                    className="text-xs font-medium hover:text-[#C73E1D]"
                  >
                    View all
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {menuItems.slice(0, 3).map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[18px] bg-[#F0E8DC]/70 p-3"
                    >
                      <FoodImage
                        item={item}
                        className="h-24 w-full rounded-[15px]"
                      />
                      <h3 className="mt-3 text-sm font-semibold">
                        {item.name}
                      </h3>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold">
                          ₱{item.price}
                        </span>
                        <button
                          onClick={() => addItem(item.id)}
                          aria-label={`Add ${item.name}`}
                        >
                          <PlusCircle size={25} />
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* MENU PAGE */}

          {activeTab === "Menu" && (
            <div>
              <header className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm opacity-60"> Welcome back, {firstName}!</p>
                  <h1 className="mt-1 text-3xl font-bold">Menu</h1>
                  <p className="mt-1 text-sm opacity-70">
                    Choose your items
                  </p>
                </div>

                <button
                  onClick={() => setModal("cart")}
                  className="relative flex h-12 w-12 items-center justify-center rounded-xl bg-[#2D2A26] text-white"
                >
                  <ShoppingBag size={22} />
                  {cartCount > 0 && (
                    <span className="absolute -right-2 -top-2 rounded-full bg-[#C73E1D] px-2 py-1 text-xs font-bold">
                      {cartCount}
                    </span>
                  )}
                </button>
              </header>

              <label className="mt-6 flex items-center gap-3 rounded-2xl border border-[#2D2A26]/10 bg-white px-4 py-3">
                <Search size={20} className="opacity-60" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search food items..."
                  className="w-full bg-transparent text-sm outline-none"
                />
                {search && (
                  <button onClick={() => setSearch("")}>
                    <X size={17} />
                  </button>
                )}
              </label>

              <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
                {categories.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setActiveCategory(name)}
                    className={`flex min-h-[95px] flex-col items-center justify-center gap-2 rounded-[18px] p-3 transition ${
                      activeCategory === name
                        ? "bg-white shadow-md"
                        : "bg-[#EFEADE] hover:bg-[#E5DCCB]"
                    }`}
                  >
                    <Icon size={26} />
                    <span className="text-xs font-medium">{name}</span>
                  </button>
                ))}
              </div>

              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold">
                    {activeCategory === "All"
                      ? "All Items"
                      : activeCategory}
                  </h2>
                  <span className="text-xs opacity-60">
                    {filteredItems.length} items available
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredItems.map((item) => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-[22px] bg-[#F0E8DC]/70 p-3 transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="relative">
                        <FoodImage
                          item={item}
                          className="h-[150px] w-full rounded-[18px]"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs">
                          {item.category}
                        </span>
                      </div>

                      <div className="px-1 pb-1 pt-3">
                        <h3 className="min-h-10 font-semibold">
                          {item.name}
                        </h3>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xl font-bold">
                            ₱{item.price}
                          </span>
                          <button
                            onClick={() => addItem(item.id)}
                            aria-label={`Add ${item.name} to cart`}
                            className="hover:scale-110 hover:text-[#C73E1D]"
                          >
                            <PlusCircle size={30} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {filteredItems.length === 0 && (
                    <div className="col-span-full rounded-2xl bg-[#F0E8DC]/70 py-12 text-center">
                      <Search size={32} className="mx-auto opacity-40" />
                      <p className="mt-3 font-semibold">
                        No menu items found.
                      </p>
                      <p className="mt-1 text-sm opacity-60">
                        Try another search or category.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CHECKOUT PAGE */}

          {activeTab === "Checkout" && (
            <div>
              <header>
                <h1 className="text-3xl font-bold">Checkout</h1>
                <p className="mt-1 text-sm opacity-70">
                  Review your order and choose a payment method
                </p>
              </header>

              <div className="mt-7 rounded-[25px] bg-[#EFEADE] p-5 sm:p-7">
                <h2 className="mb-5 text-xl font-semibold">
                  Order Details
                </h2>

                <div className="space-y-5">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-4 border-b border-[#2D2A26]/10 pb-4 last:border-0"
                    >
                      <FoodImage
                        item={item}
                        className="h-16 w-16 shrink-0 rounded-[15px]"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="mt-1 text-sm opacity-60">
                          ₱{item.price.toFixed(2)} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          className="rounded-lg bg-white p-2"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>
                        <span className="min-w-6 text-center font-semibold">
                          {cart[item.id]}
                        </span>
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="rounded-lg bg-white p-2"
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-1 text-[#C73E1D]"
                          aria-label="Remove item"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <p className="w-full text-right font-bold sm:w-24">
                        ₱{(item.price * cart[item.id]).toFixed(2)}
                      </p>
                    </div>
                  ))}

                  {cartCount === 0 && (
                    <div className="py-12 text-center">
                      <ShoppingBag
                        size={40}
                        className="mx-auto opacity-40"
                      />
                      <p className="mt-3 font-semibold">
                        Your order is empty
                      </p>
                      <button
                        onClick={() => setActiveTab("Menu")}
                        className="mt-4 rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white"
                      >
                        Back to Menu
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <h2 className="mt-7 text-2xl font-semibold">
                Payment Method
              </h2>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[22px] bg-[#A5C99C] p-5">
                  <Wallet size={28} />
                  <h3 className="mt-3 text-lg font-semibold">
                    Pay with balance
                  </h3>
                  <p className="mt-3 text-sm">
                    Available: ₱{balance.toFixed(2)}
                  </p>
                </div>

                <div className="rounded-[22px] bg-[#EFEADE] p-5">
                  <Star size={28} />
                  <h3 className="mt-3 text-lg font-semibold">
                    Use reward points
                  </h3>
                  <p className="mt-3 text-sm">
                    Available: {points} pts
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs opacity-60">
                Orders are currently paid using your account balance.
                Reward-point payment is not configured yet.
              </p>

              <button
                onClick={placeOrder}
                disabled={cartCount === 0}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-[18px] bg-[#C73E1D] px-5 py-4 text-lg font-semibold text-white transition hover:bg-[#AD3519] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Confirm Order
                <CheckCircle2 size={21} />
              </button>

              <button
                onClick={() => setActiveTab("Menu")}
                className="mt-3 w-full rounded-[18px] bg-[#EFEADE] px-5 py-4 font-semibold transition hover:bg-[#E5DCCB]"
              >
                Back to Menu
              </button>
            </div>
          )}

          {/* REWARDS PAGE */}

          {activeTab === "Rewards" && (
            <div>
              <header>
                <h1 className="text-2xl font-bold sm:text-3xl">
                  Balance &amp; Rewards
                </h1>
                <p className="mt-1 text-xs opacity-60">
                  Check your account and redeem points
                </p>
              </header>

              {/* BALANCE AND REWARD SUMMARY */}

              <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex min-h-[105px] flex-col justify-between rounded-[18px] bg-[#D3E5CC] p-4">
                  <p className="text-xs">Account Balance</p>
                  <p className="text-xl font-bold">
                    ₱{balance.toFixed(2)}
                  </p>
                </div>

                <div className="flex min-h-[105px] flex-col justify-between rounded-[18px] bg-[#FFD5C6] p-4">
                  <p className="text-xs">Reward points</p>
                  <p className="text-xl font-bold">{points} pts</p>
                </div>

                <div className="flex min-h-[105px] flex-col justify-between rounded-[18px] bg-[#F9DA8A] p-4">
                  <p className="text-xs">Reward member</p>
                  <p className="text-xl font-bold">{displayName}</p>
                </div>
              </div>

              {/* REDEEM REWARDS */}

              <div className="mt-7">
                <h2 className="text-xl font-semibold">
                  Redeem Rewards
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {rewards.map((reward) => {
                    const alreadyRedeemed =
                      redeemedRewards.includes(reward.id);
                    const canRedeem = points >= reward.points;

                    return (
                      <article
                        key={reward.id}
                        className={`rounded-[20px] ${reward.background} p-4`}
                      >
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white">
                          <RewardIcon type={reward.icon} />
                        </div>

                        <h3 className="mt-3 text-center text-sm font-semibold">
                          {reward.name}
                        </h3>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-medium">
                            {reward.points} pts
                          </span>

                          <button
                            onClick={() => redeemReward(reward)}
                            disabled={!canRedeem || alreadyRedeemed}
                            className="rounded-full bg-[#2D2A26] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C73E1D] disabled:cursor-not-allowed disabled:bg-[#77736E] disabled:opacity-60"
                          >
                            {alreadyRedeemed
                              ? "Redeemed"
                              : "Redeem"}
                          </button>
                        </div>

                        {!canRedeem && !alreadyRedeemed && (
                          <p className="mt-2 text-center text-[10px] opacity-60">
                            Not enough points
                          </p>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 rounded-[18px] bg-[#EFEADE] p-4">
                <div className="flex items-center gap-2">
                  <Gift size={19} />
                  <p className="text-sm font-semibold">
                    How to earn points
                  </p>
                </div>
                <p className="mt-2 text-xs leading-5 opacity-70">
                  Every order adds reward points to your account.
                  In this demo, you earn 1 point for every ₱10 spent.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL */}

        <aside className="flex min-w-0 flex-col rounded-[20px] bg-white/55 p-4 sm:p-5">

          {/* REWARDS RIGHT PANEL */}

          {activeTab === "Rewards" && (
            <>
              <h2 className="text-xl font-bold">Recent Activity</h2>

              <div className="mt-5 space-y-4">
                {recentActivity.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between gap-2 text-xs"
                  >
                    <span className="opacity-70">
                      {activity.name}
                    </span>
                    <span className="shrink-0 text-right font-semibold">
                      {activity.amount && (
                        <span className="block">{activity.amount}</span>
                      )}
                      <span>{activity.points}</span>
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-auto pt-8">
                <button
                  onClick={() => setActiveTab("Home")}
                  className="w-full rounded-[15px] bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#AD3519]"
                >
                  Done
                </button>
              </div>
            </>
          )}

          {/* CHECKOUT RIGHT PANEL */}

          {activeTab === "Checkout" && (
            <>
              <h2 className="text-2xl font-semibold">Summary</h2>

              <div className="mt-7 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm opacity-70">Sub Total</span>
                  <span className="font-semibold">
                    ₱{cartTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm opacity-70">Items</span>
                  <span className="font-semibold">{cartCount}</span>
                </div>

                <div className="border-t border-dashed border-[#2D2A26]/40 pt-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xl font-semibold">TOTAL</span>
                    <span className="text-2xl font-bold">
                      ₱{cartTotal.toFixed(2)}
                    </span>
                  </div>
                </div>

                <p className="text-xs opacity-60">
                  Available balance: ₱{balance.toFixed(2)}
                </p>
              </div>

              <div className="mt-auto space-y-3 pt-8">
                <button
                  onClick={placeOrder}
                  disabled={cartCount === 0}
                  className="w-full rounded-[15px] bg-[#C73E1D] px-4 py-4 text-sm font-semibold text-white hover:bg-[#AD3519] disabled:opacity-40"
                >
                  Confirm Order
                </button>

                <button
                  onClick={() => setActiveTab("Menu")}
                  className="w-full rounded-[15px] bg-[#EFEADE] px-4 py-4 text-sm font-semibold hover:bg-[#E5DCCB]"
                >
                  Back to Menu
                </button>
              </div>
            </>
          )}

          {/* HOME AND MENU RIGHT PANEL */}

          {(activeTab === "Home" || activeTab === "Menu") && (
            <>
              <div className="rounded-[18px] bg-[#F9DA8A] p-4">
                <h2 className="text-lg font-bold">
                  Earn points on every order
                </h2>
                <p className="mt-2 text-xs">
                  Redeem your points at Rewards.
                </p>
                <button
                  onClick={() => setActiveTab("Rewards")}
                  className="mt-4 rounded-xl bg-[#2D2A26] px-4 py-2 text-xs font-semibold text-white"
                >
                  View Rewards
                </button>
              </div>

              <div className="mt-7 flex items-center justify-between">
                <h2 className="text-lg font-bold">My Order</h2>
                <button
                  onClick={() => setCart({})}
                  className="text-xs font-semibold text-[#C73E1D]"
                >
                  Clear
                </button>
              </div>

              <p className="mt-1 text-xs opacity-60">
                {cartCount} item(s) in your order
              </p>

              <div className="mt-5 flex-1 space-y-4">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3"
                  >
                    <FoodImage
                      item={item}
                      className="h-14 w-14 shrink-0 rounded-xl"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        ₱{item.price}
                      </p>

                      <div className="mt-2 flex items-center gap-2">
                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          className="rounded-lg bg-[#EFE3CC] p-1"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-bold">
                          {cart[item.id]}
                        </span>
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="rounded-lg bg-[#EFE3CC] p-1"
                        >
                          <Plus size={12} />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-auto text-[#C73E1D]"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {cartCount === 0 && (
                  <div className="rounded-xl bg-[#F0E8DC]/70 px-3 py-8 text-center">
                    <ShoppingBag
                      size={32}
                      className="mx-auto opacity-40"
                    />
                    <p className="mt-3 text-sm font-semibold">
                      Your order is empty
                    </p>
                    <p className="mt-1 text-xs opacity-60">
                      Add food items to get started.
                    </p>
                  </div>
                )}
              </div>

              <div className="my-5 border-t border-dashed border-[#2D2A26]/30" />

              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Recent Orders</h3>
                <button
                  onClick={() => setModal("orders")}
                  className="text-xs font-semibold text-[#C73E1D]"
                >
                  View all
                </button>
              </div>

              <div className="mt-3 space-y-2">
                {recentOrders.slice(0, 2).map((order) => (
                  <button
                    key={order.id}
                    onClick={() => reorder(order.name)}
                    className="flex w-full items-center justify-between rounded-xl p-2 text-left hover:bg-white/70"
                  >
                    <span className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFE3CC]">
                        <Utensils size={17} />
                      </span>
                      <span>
                        <span className="block text-xs font-medium">
                          {order.name}
                        </span>
                        <span className="text-[10px] opacity-50">
                          Reorder
                        </span>
                      </span>
                    </span>
                    <span className="text-xs font-semibold">
                      ₱{order.price}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-5 border-t border-dashed border-[#2D2A26]/40 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Sub Total</span>
                  <span className="text-lg font-bold">
                    ₱{cartTotal.toFixed(2)}
                  </span>
                </div>
                <p className="mt-2 text-xs opacity-60">
                  Available balance: ₱{balance.toFixed(2)}
                </p>
                <button
                  onClick={() => setActiveTab("Checkout")}
                  disabled={cartCount === 0}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-[15px] bg-[#2D2A26] px-4 py-3 text-sm font-semibold text-white hover:bg-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Go to checkout
                  <ChevronRight size={18} />
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

      {/* NOTIFICATION */}

      {notice && (
        <div className="fixed bottom-5 left-1/2 z-[80] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-xl bg-[#2D2A26] px-4 py-3 text-sm text-white shadow-xl">
          <span>{notice}</span>
          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {/* MODALS */}

      {modal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2D2A26]/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#F9F5EF] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {modal === "cart"
  ? "Your Cart"
  : modal === "balance"
  ? "Account Balance"
  : modal === "profile"
  ? "Edit Student Profile"
  : "Recent Orders"}
              </h2>

              <button
                onClick={() => setModal(null)}
                aria-label="Close modal"
                className="rounded-full p-2 hover:bg-black/5"
              >
                <X />
              </button>
            </div>
                    {modal === "profile" && (
  <div className="mt-6">
    <div className="rounded-2xl bg-[#D3E5CC] p-5">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
          <UserRound size={24} />
        </div>

        <div>
          <h3 className="font-semibold">
            Student Information
          </h3>
          <p className="text-xs opacity-60">
            Your registered student details
          </p>
        </div>
      </div>
    </div>

    {/* STUDENT ID - READ ONLY */}
    <div className="mt-5">
      <label className="mb-2 block text-sm font-semibold">
        Student ID Number
      </label>

      <input
        type="text"
        value={studentId}
        readOnly
        disabled
        className="w-full rounded-xl border border-[#2D2A26]/15 bg-[#EFEADE] px-4 py-3 font-semibold tracking-widest text-[#2D2A26]/70 outline-none"
      />

      <p className="mt-2 text-xs opacity-50">
        Your Student ID cannot be changed.
      </p>
    </div>

    {/* FULL NAME */}
    <div className="mt-5">
      <label className="mb-2 block text-sm font-semibold">
        Full Name
      </label>

      <input
        type="text"
        value={nameDraft}
        onChange={(e) => {
          setNameDraft(e.target.value);
          setProfileError("");
        }}
        disabled={profileSaving || !isEditingProfile}
        placeholder="Enter your full name"
        maxLength={100}
        className="w-full rounded-xl border border-[#2D2A26]/15 bg-white px-4 py-3 outline-none transition focus:border-[#C73E1D] disabled:bg-[#EFEADE]"
      />

      <p className="mt-2 text-xs opacity-50">
        You can update the name associated with your student account.
      </p>
    </div>

    {/* ERROR MESSAGE */}
    {profileError && (
      <p
        role="alert"
        className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700"
      >
        {profileError}
      </p>
    )}

    {/* PROFILE BUTTONS */}
    <div className="mt-6 flex flex-col gap-3 sm:flex-row">
      {!isEditingProfile ? (
        <button
          type="button"
          onClick={() => {
            setNameDraft(studentProfile?.fullName || "");
            setProfileError("");
            setIsEditingProfile(true);
          }}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-5 py-3 font-semibold text-white transition hover:bg-[#AD3519]"
        >
          <Pencil size={17} />
          Edit Name
        </button>
      ) : (
        <button
          type="button"
          onClick={() => void saveStudentProfile()}
          disabled={profileSaving}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-5 py-3 font-semibold text-white transition hover:bg-[#AD3519] disabled:opacity-50"
        >
          {profileSaving ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={18} />
              Save Changes
            </>
          )}
        </button>
      )}

      <button
        type="button"
        disabled={profileSaving}
        onClick={() => {
          setNameDraft(studentProfile?.fullName || "");
          setProfileError("");
          setIsEditingProfile(false);
          setModal(null);
        }}
        className="flex-1 rounded-xl bg-[#EFE3CC] px-5 py-3 font-semibold transition hover:bg-[#DCC9A4] disabled:opacity-50"
      >
        Cancel
      </button>
    </div>
  </div>
)}
            {modal === "cart" && (
              <>
                <div className="mt-6 space-y-3">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-xl bg-white/70 p-3"
                    >
                      <FoodImage
                        item={item}
                        className="h-14 w-14 shrink-0 rounded-xl"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm opacity-60">
                          ₱{item.price} each
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => changeQuantity(item.id, -1)}
                          className="rounded-full bg-[#EFE3CC] p-1"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-5 text-center font-semibold">
                          {cart[item.id]}
                        </span>
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="rounded-full bg-[#EFE3CC] p-1"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-1 text-red-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}

                  {!cartCount && (
                    <p className="py-8 text-center text-sm opacity-60">
                      Your cart is empty. Add something delicious!
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#2D2A26]/15 pt-4 text-lg font-bold">
                  <span>Total</span>
                  <span>₱{cartTotal.toFixed(2)}</span>
                </div>

                <p className="mt-1 text-sm opacity-60">
                  Available balance: ₱{balance.toFixed(2)}
                </p>

                <button
                  onClick={() => {
                    setModal(null);
                    setActiveTab("Checkout");
                  }}
                  disabled={!cartCount}
                  className="mt-5 w-full rounded-xl bg-[#C73E1D] py-4 font-semibold text-white hover:bg-[#AD3519] disabled:opacity-40"
                >
                  Proceed to checkout
                </button>
              </>
            )}

            {modal === "balance" && (
              <div className="mt-6 rounded-2xl bg-[#D3E5CC] p-6">
                <Wallet size={30} />
                <p className="mt-4 text-sm">
                  Available account balance
                </p>
                <p className="mt-1 text-4xl font-bold">
                  ₱{balance.toFixed(2)}
                </p>
                <p className="mt-3 text-sm opacity-65">
                  Your current demo account balance.
                </p>
              </div>
            )}

            {modal === "orders" && (
              <div className="mt-6 space-y-3">
                {recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between rounded-xl bg-white/70 p-4"
                  >
                    <span>{order.name}</span>
                    <div className="flex items-center gap-3">
                      <strong>₱{order.price}</strong>
                      <button
                        onClick={() => {
                          reorder(order.name);
                          setModal(null);
                        }}
                        className="text-xs font-semibold text-[#C73E1D]"
                      >
                        Reorder
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
