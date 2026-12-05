import { useEffect, useMemo, useState } from "react";
import {
  Home, LayoutGrid, ShoppingCart, Star, Search, ShoppingBag,
  PlusCircle, Utensils, CakeSlice, Drumstick, Soup, CupSoda,
  X, Minus, Plus, Trash2, UserRound, ChevronRight, Pizza,
  Gift, Salad, CheckCircle2, Loader2, Megaphone, Receipt,
  Bell, History, Clock, RefreshCw, LogOut, Lock,
} from "lucide-react";

import {
  getStudentProfile,
  updateStudentName,
  type StudentProfile,
} from "../services/studentVerification";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

type Props = {
  studentId: string;
  onLogout: () => void;
};

type Announcement = {
  id: number | string;
  title: string;
  message: string;
};

type DashboardContent = {
  welcome_title: string;
  welcome_message: string;
  promo_title: string;
  promo_message: string;
};

type MenuItem = {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
  isPopularToday: boolean;
  icon: "cake" | "meal" | "ramen" | "drink";
};

type Reward = {
  id: number;
  name: string;
  description: string;
  points: number;
  imageUrl?: string;
  icon: "drink" | "snack" | "meal";
  background: string;
};

type RewardRedemption = {
  id: string;
  voucher_code: string;
  reward_name: string;
  points_spent: number;
  status: "pending" | "claimed" | "cancelled";
  created_at: string;
};

type Order = {
  id: string;
  total_amount: number;
  status: string;
  created_at: string;
  items?: {
    item_name: string;
    quantity: number;
    unit_price: number;
    line_total?: number;
  }[];
};

type StudentNotification = {
  id: string;
  title: string;
  message: string;
  type?: string;
  is_read: boolean;
};

type TabType = "Home" | "Menu" | "Checkout" | "Rewards" | "History";
type ModalType = "cart" | "profile" | null;

function FoodImage({
  item,
  className = "",
  onImageClick,
}: {
  item: MenuItem;
  className?: string;
  onImageClick?: (url: string, name: string) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const Icon =
    item.icon === "cake" ? CakeSlice :
    item.icon === "ramen" ? Soup :
    item.icon === "drink" ? CupSoda : Drumstick;

  const background =
    item.icon === "cake" ? "bg-[#DCC9A4]" :
    item.icon === "ramen" ? "bg-[#FFD5C6]" :
    item.icon === "drink" ? "bg-[#A5C99C]" : "bg-[#EFE3CC]";

  if (item.imageUrl && !imageFailed) {
    return (
      <button
        type="button"
        onClick={() => onImageClick?.(item.imageUrl!, item.name)}
        className={`group relative block cursor-zoom-in overflow-hidden ${className}`}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={() => setImageFailed(true)}
        />
      </button>
    );
  }

  return (
    <div className={`flex items-center justify-center ${background} ${className}`}>
      <Icon size={42} strokeWidth={1.6} />
    </div>
  );
}

function RewardIcon({ type }: { type: Reward["icon"] }) {
  if (type === "drink") return <CupSoda size={28} />;
  if (type === "snack") return <Salad size={28} />;
  return <Soup size={28} />;
}

function RewardImage({
  reward,
  onImageClick,
}: {
  reward: Reward;
  onImageClick?: (url: string, name: string) => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  if (reward.imageUrl && !imageFailed) {
    return (
      <button
        type="button"
        onClick={() => onImageClick?.(reward.imageUrl!, reward.name)}
        className="group relative block h-[140px] w-full cursor-zoom-in overflow-hidden rounded-[15px] bg-white"
      >
        <img
          src={reward.imageUrl}
          alt={reward.name}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          onError={() => setImageFailed(true)}
        />
      </button>
    );
  }

  return (
    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white">
      <RewardIcon type={reward.icon} />
    </div>
  );
}

function getStudentInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);

  if (nameParts.length === 0) return "KT";

  if (nameParts.length === 1) {
    return nameParts[0].charAt(0).toUpperCase();
  }

  return (
    nameParts[0].charAt(0) +
    nameParts[nameParts.length - 1].charAt(0)
  ).toUpperCase();
}

function getOrderStatus(status: string) {
  const value = String(status || "").toLowerCase();

  if (["completed", "confirmed", "paid"].includes(value)) {
    return {
      label: "Successful",
      className: "bg-green-100 text-green-700",
      icon: CheckCircle2,
    };
  }

  if (value === "cancelled") {
    return {
      label: "Cancelled",
      className: "bg-red-100 text-red-700",
      icon: X,
    };
  }

  if (value === "preparing" || value === "ready") {
    return {
      label: value === "ready" ? "Ready for pickup" : "Preparing",
      className: "bg-blue-100 text-blue-700",
      icon: Clock,
    };
  }

  return {
    label: "Pending",
    className: "bg-yellow-100 text-yellow-800",
    icon: Clock,
  };
}

export default function KainTapDashboard({
  studentId,
  onLogout,
}: Props) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const [activeTab, setActiveTab] = useState<TabType>("Home");
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [dashboardContent, setDashboardContent] =
    useState<DashboardContent>({
      welcome_title: "Welcome back!",
      welcome_message: "What would you like to eat today?",
      promo_title: "Hungry? Start your order",
      promo_message: "Find something delicious today.",
    });

  const [contentLoading, setContentLoading] = useState(true);
  const [contentError, setContentError] = useState("");

  const [studentProfile, setStudentProfile] =
    useState<StudentProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [savingName, setSavingName] = useState(false);

  const [cart, setCart] = useState<Record<number, number>>({});
  const [modal, setModal] = useState<ModalType>(null);
  const [notice, setNotice] = useState("");
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  const [points, setPoints] = useState(0);
  const [pointsLoading, setPointsLoading] = useState(true);

  const [redemptions, setRedemptions] = useState<RewardRedemption[]>([]);
  const [redeemingId, setRedeemingId] = useState<number | null>(null);
  const [confirmReward, setConfirmReward] = useState<Reward | null>(null);

  const [hasRedemptionPin, setHasRedemptionPin] = useState<boolean | null>(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  const [pinSetupModalOpen, setPinSetupModalOpen] = useState(false);
  const [pendingRewardAfterPin, setPendingRewardAfterPin] = useState<Reward | null>(null);
  const [currentPinDraft, setCurrentPinDraft] = useState("");
  const [newPinDraft, setNewPinDraft] = useState("");
  const [confirmPinDraft, setConfirmPinDraft] = useState("");
  const [savingPin, setSavingPin] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);

  const [readAnnouncementIds, setReadAnnouncementIds] =
    useState<Set<string>>(() => {
      try {
        const saved = localStorage.getItem(
          `kaintap_read_announcements_${studentId}`
        );

        const parsed = saved ? JSON.parse(saved) : [];
        return new Set(
          Array.isArray(parsed) ? parsed.map(String) : []
        );
      } catch {
        return new Set();
      }
    });

  const [selectedImage, setSelectedImage] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const [notifications, setNotifications] =
    useState<StudentNotification[]>([]);

  const showNotice = (message: string) => {
    setNotice(message);
    setNoticeModalOpen(true);
  };

  // Save read notification IDs in this browser.
  useEffect(() => {
    try {
      localStorage.setItem(
        `kaintap_read_announcements_${studentId}`,
        JSON.stringify([...readAnnouncementIds])
      );
    } catch (error) {
      console.error("Unable to save notification read status:", error);
    }
  }, [readAnnouncementIds, studentId]);

  // Create notifications from announcements.
  useEffect(() => {
    setNotificationsLoading(true);

    const announcementNotifications: StudentNotification[] =
      announcements.map((announcement) => {
        const id = `announcement-${announcement.id}`;

        return {
          id,
          title: announcement.title,
          message: announcement.message,
          type: "announcement",
          is_read: readAnnouncementIds.has(id),
        };
      });

    setNotifications(announcementNotifications);
    setNotificationsLoading(false);
  }, [announcements, readAnnouncementIds]);

  const unreadCount = notifications.filter(
    (item) => !item.is_read
  ).length;

  const markNotificationRead = (id: string) => {
    setReadAnnouncementIds((current) => {
      const updated = new Set(current);
      updated.add(id);
      return updated;
    });

    setNotifications((current) =>
      current.map((item) =>
        item.id === id ? { ...item, is_read: true } : item
      )
    );
  };

  const markAllNotificationsRead = () => {
    const allIds = notifications.map((item) => item.id);

    setReadAnnouncementIds((current) => {
      const updated = new Set(current);
      allIds.forEach((id) => updated.add(id));
      return updated;
    });

    setNotifications((current) =>
      current.map((item) => ({ ...item, is_read: true }))
    );
  };

  // Load public dashboard content.
  useEffect(() => {
    let cancelled = false;

    const fetchContent = async (endpoint: string) => {
      const response = await fetch(`${API_URL}/api/content/${endpoint}`);

      if (!response.ok) {
        throw new Error(`Unable to load ${endpoint}.`);
      }

      const result = await response.json();

      if (result.success === false) {
        throw new Error(result.message || `Unable to load ${endpoint}.`);
      }

      return result.data ?? [];
    };

    const loadContent = async () => {
      const results = await Promise.allSettled([
        fetchContent("menu-items"),
        fetchContent("rewards"),
        fetchContent("announcements"),
        fetchContent("dashboard-content"),
      ]);

      if (cancelled) return;

      const errors: string[] = [];

      if (results[0].status === "fulfilled") {
        const data = Array.isArray(results[0].value)
          ? results[0].value
          : [];

        setMenuItems(
          data
            .filter((item: any) => item.is_available === true)
            .map((item: any) => {
              const category = String(item.category || "Meals");
              const name = String(item.name || "").toLowerCase();
              const normalized = category.toLowerCase();

              let icon: MenuItem["icon"] = "meal";

              if (normalized.includes("dessert") || name.includes("cake")) {
                icon = "cake";
              } else if (
                normalized.includes("drink") ||
                name.includes("juice") ||
                name.includes("coffee")
              ) {
                icon = "drink";
              } else if (
                name.includes("ramen") ||
                name.includes("noodle") ||
                name.includes("soup")
              ) {
                icon = "ramen";
              }

              return {
                id: Number(item.id),
                name: String(item.name || "Unnamed Item"),
                description: String(
                  item.description || "No description available."
                ),
                price: Number(item.price || 0),
                category,
                imageUrl: item.image_url || "",
                isPopularToday: item.is_popular_today === true,
                icon,
              };
            })
        );
      } else {
        errors.push("Menu items could not be loaded.");
      }

      if (results[1].status === "fulfilled") {
        const data = Array.isArray(results[1].value)
          ? results[1].value
          : [];

        const backgrounds = [
          "bg-[#EFE3CC]",
          "bg-[#D3E5CC]",
          "bg-[#DCC9A4]",
        ];

        setRewards(
          data
            .filter((item: any) => item.is_available === true)
            .map((item: any, index: number) => {
              const name = String(item.name || "").toLowerCase();
              const savedIcon = String(item.icon || "").toLowerCase();

              let icon: Reward["icon"] = "meal";

              if (savedIcon.includes("drink") || name.includes("drink")) {
                icon = "drink";
              } else if (
                savedIcon.includes("snack") ||
                name.includes("snack")
              ) {
                icon = "snack";
              }

              return {
                id: Number(item.id),
                name: String(item.name || "Unnamed Reward"),
                description: String(item.description || ""),
                points: Number(item.points_cost || 0),
                imageUrl: item.image_url || item.imageUrl || "",
                icon,
                background: backgrounds[index % backgrounds.length],
              };
            })
        );
      } else {
        errors.push("Rewards could not be loaded.");
      }

      if (results[2].status === "fulfilled") {
        const data = Array.isArray(results[2].value)
          ? results[2].value
          : [];

        setAnnouncements(
          data.map((item: any) => ({
            id: item.id,
            title: String(item.title || ""),
            message: String(item.message || ""),
          }))
        );
      } else {
        errors.push("Announcements could not be loaded.");
      }

      if (results[3].status === "fulfilled") {
        const raw = results[3].value;
        const data = Array.isArray(raw) ? raw[0] : raw;

        if (data && typeof data === "object") {
          setDashboardContent((current) => ({
            ...current,
            welcome_title: data.welcome_title ?? current.welcome_title,
            welcome_message: data.welcome_message ?? current.welcome_message,
            promo_title: data.promo_title ?? current.promo_title,
            promo_message: data.promo_message ?? current.promo_message,
          }));
        }
      } else {
        errors.push("Dashboard content could not be loaded.");
      }

      setContentError(errors.join(" "));
      setContentLoading(false);
    };

    void loadContent();

    const interval = window.setInterval(() => {
      void loadContent();
    }, 30000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

  // Load student profile.
  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      if (!studentId) {
        setStudentProfile(null);
        setNameDraft("");
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);

      try {
        const profile = await getStudentProfile(studentId);

        if (!cancelled) {
          setStudentProfile(profile);
          setNameDraft(profile.fullName || "");
        }
      } catch (error) {
        console.error("PROFILE ERROR:", error);
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    void loadProfile();

    return () => {
      cancelled = true;
    };
  }, [studentId]);

  // Refresh points from backend.
  const loadPoints = async () => {
    if (!studentId) {
      setPoints(0);
      setPointsLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/student-verification/${studentId}/wallet`
      );

      const result = await response.json();

      console.log("WALLET API RESPONSE:", result);

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Unable to load reward points."
        );
      }

      const data = result.data ?? result;
      const wallet = data.wallet ?? data;

      setPoints(
        Number(
          wallet.rewardPoints ??
          wallet.reward_points ??
          data.rewardPoints ??
          data.reward_points ??
          0
        )
      );
    } catch (error) {
      console.error("POINTS ERROR:", error);
    } finally {
      setPointsLoading(false);
    }
  };

  // Load student reward vouchers.
  const loadRedemptions = async () => {
    if (!studentId) {
      setRedemptions([]);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/rewards/student/${studentId}`
      );
      const result = await response.json();

      if (response.ok && result.success !== false) {
        setRedemptions(Array.isArray(result.data) ? result.data : []);
      }
    } catch (error) {
      console.error("REDEMPTIONS ERROR:", error);
    }
  };

  // Check if student has already set up a redemption PIN.
  const loadPinStatus = async () => {
    if (!studentId) {
      setHasRedemptionPin(null);
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/rewards/pin-status/${studentId}`
      );
      const result = await response.json();

      if (response.ok && result.success !== false) {
        setHasRedemptionPin(Boolean(result.hasPin));
      }
    } catch (error) {
      console.error("PIN STATUS ERROR:", error);
    }
  };

  // Open PIN setup modal if no PIN exists yet, otherwise open PIN prompt to redeem.
  const openRedeemFlow = (reward: Reward) => {
    setPinInput("");
    setPinError("");

    if (hasRedemptionPin === false) {
      setPendingRewardAfterPin(reward);
      setCurrentPinDraft("");
      setNewPinDraft("");
      setConfirmPinDraft("");
      setPinSetupModalOpen(true);
      return;
    }

    setConfirmReward(reward);
  };

  // Save or update student redemption PIN.
  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError("");

    if (!/^\d{4,6}$/.test(newPinDraft)) {
      setPinError("PIN must be 4 to 6 digits.");
      return;
    }

    if (newPinDraft !== confirmPinDraft) {
      setPinError("PINs do not match.");
      return;
    }

    if (savingPin) return;
    setSavingPin(true);

    try {
      const response = await fetch(`${API_URL}/api/rewards/setup-pin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          pin: newPinDraft,
          currentPin: hasRedemptionPin ? currentPinDraft : undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to save Redemption PIN.");
      }

      setHasRedemptionPin(true);
      setPinSetupModalOpen(false);
      setCurrentPinDraft("");
      setNewPinDraft("");
      setConfirmPinDraft("");

      if (pendingRewardAfterPin) {
        const rewardToRedeem = pendingRewardAfterPin;
        setPendingRewardAfterPin(null);
        setPinInput("");
        setConfirmReward(rewardToRedeem);
      } else {
        showNotice(result.message || "Redemption PIN saved!");
      }
    } catch (error) {
      setPinError(
        error instanceof Error ? error.message : "Unable to save PIN."
      );
    } finally {
      setSavingPin(false);
    }
  };

  // Redeem a reward for a Pending Claim voucher after PIN verification.
  const handleRedeemReward = async (reward: Reward) => {
    if (redeemingId || points < reward.points) return;

    if (!/^\d{4,6}$/.test(pinInput)) {
      setPinError("Enter your 4-to-6-digit Redemption PIN.");
      return;
    }

    setRedeemingId(reward.id);
    setPinError("");

    try {
      const response = await fetch(`${API_URL}/api/rewards/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          rewardId: reward.id,
          pin: pinInput,
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        if (result.code === "PIN_NOT_SET") {
          setHasRedemptionPin(false);
          setConfirmReward(null);
          setPendingRewardAfterPin(reward);
          setPinSetupModalOpen(true);
          return;
        }
        throw new Error(result.message || "Unable to redeem reward.");
      }

      setConfirmReward(null);
      setPinInput("");
      await Promise.all([loadPoints(), loadRedemptions()]);

      showNotice(
        result.message ||
          "Reward redeemed! Show your Pending Claim voucher at the cashier."
      );
    } catch (error) {
      console.error("REDEEM ERROR:", error);
      setPinError(
        error instanceof Error
          ? error.message
          : "Something went wrong while redeeming this reward."
      );
    } finally {
      setRedeemingId(null);
    }
  };

  // Load order history.
  const loadOrders = async () => {
    if (!studentId) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/student-orders/${studentId}`
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load order history.");
      }

      const data = result.data ?? [];
      setOrders(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("ORDER HISTORY ERROR:", error);
    } finally {
      setOrdersLoading(false);
    }
  };

  // Initial load and automatic refresh.
  useEffect(() => {
    void loadPoints();
    void loadRedemptions();
    void loadPinStatus();
    void loadOrders();

    const interval = window.setInterval(() => {
      void loadPoints();
      void loadRedemptions();
      void loadOrders();
    }, 10000);

    return () => window.clearInterval(interval);
  }, [studentId]);

  const displayName =
    studentProfile?.fullName?.trim() || "Student";

  const firstName =
    displayName === "Student"
      ? "Student"
      : displayName.split(/\s+/)[0];

  const availableCategories = useMemo(() => {
    const unique = [
      ...new Set(menuItems.map((item) => item.category).filter(Boolean)),
    ];

    return [
      { name: "All", icon: LayoutGrid },
      ...unique.map((name) => {
        const normalized = name.toLowerCase();

        const Icon = normalized.includes("drink")
          ? CupSoda
          : normalized.includes("dessert")
          ? CakeSlice
          : normalized.includes("snack")
          ? Pizza
          : normalized.includes("burger")
          ? Utensils
          : normalized.includes("soup") || normalized.includes("noodle")
          ? Soup
          : Drumstick;

        return { name, icon: Icon };
      }),
    ];
  }, [menuItems]);

  const popularTodayItems = useMemo(
    () => menuItems.filter((item) => item.isPopularToday).slice(0, 3),
    [menuItems]
  );

  const filteredItems = useMemo(
    () =>
      menuItems.filter((item) => {
        const matchesSearch = item.name
          .toLowerCase()
          .includes(search.toLowerCase());

        const matchesCategory =
          activeCategory === "All" || item.category === activeCategory;

        return matchesSearch && matchesCategory;
      }),
    [menuItems, search, activeCategory]
  );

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

    showNotice("Item added to your order.");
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

  // Submit order. Backend should create a pending order.
  const placeOrder = async () => {
    if (cartCount === 0) {
      showNotice("Your order is empty.");
      return;
    }

    if (!/^\d{7}$/.test(studentId)) {
      showNotice("A valid 7-digit Student ID is required.");
      return;
    }

    if (checkoutLoading) return;

    setCheckoutLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/student-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          items: cartItems.map((item) => ({
            menuItemId: item.id,
            quantity: cart[item.id],
          })),
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to submit your order.");
      }

      setCart({});
      setModal(null);
      setActiveTab("History");

      await loadOrders();

      showNotice(
        "Order submitted successfully! Status: Pending. Please proceed to the cashier."
      );
    } catch (error) {
      console.error("CHECKOUT ERROR:", error);

      showNotice(
        error instanceof Error
          ? error.message
          : "Something went wrong while submitting your order."
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  const openTab = (name: TabType) => {
    setActiveTab(name);
    setModal(null);
    setNotificationOpen(false);

    if (name === "History") void loadOrders();
    if (name === "Rewards") {
      void loadPoints();
      void loadRedemptions();
      void loadPinStatus();
    }
  };

  // Save student name through the backend service.
  const saveStudentName = async () => {
    const fullName = nameDraft.trim();

    if (fullName.length < 2 || fullName.length > 100) {
      showNotice("Name must be between 2 and 100 characters.");
      return;
    }

    if (savingName) return;

    setSavingName(true);

    try {
      const updatedProfile = await updateStudentName(studentId, fullName);

      if (!updatedProfile?.fullName) {
        throw new Error("The server did not return the updated student name.");
      }

      setStudentProfile(updatedProfile);
      setNameDraft(updatedProfile.fullName);
      setEditingName(false);
      setModal(null);

      showNotice("Your name has been updated successfully.");
    } catch (error) {
      console.error("UPDATE NAME ERROR:", error);

      showNotice(
        error instanceof Error
          ? error.message
          : "Unable to update your name. Please try again."
      );
    } finally {
      setSavingName(false);
    }
  };

  const confirmLogout = () => {
    setShowLogoutConfirm(false);
    onLogout();
  };

  const navItems: { name: TabType; icon: typeof Home }[] = [
    { name: "Home", icon: Home },
    { name: "Menu", icon: LayoutGrid },
    { name: "Checkout", icon: ShoppingCart },
    { name: "Rewards", icon: Star },
    { name: "History", icon: History },
  ];

  return (
    <main className="min-h-screen bg-[#F0E8DC] p-3 font-['Poppins',sans-serif] text-[#2D2A26] sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-[1640px] gap-4 rounded-[20px] bg-[#F9F5EF] p-4 sm:p-6 lg:grid-cols-[245px_minmax(0,1fr)] xl:grid-cols-[260px_minmax(0,1fr)_300px]">

        {/* SIDEBAR */}
        <aside className="flex flex-col rounded-[20px] bg-white/55 p-4 sm:p-5">
          <div className="flex items-center justify-center">
            <div className="flex h-[70px] w-[70px] items-center justify-center rounded-[18px] bg-[#F6CC5E] text-2xl font-bold">
              {getStudentInitials(displayName)}
            </div>
          </div>

          <div className="mt-3 text-center">
            <h2 className="text-sm font-semibold">
              {profileLoading ? "Loading profile..." : displayName}
            </h2>
            <p className="mt-1 break-all text-[10px] opacity-50">
              Student ID: {studentId || "Guest"}
            </p>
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
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/80 text-[#2D2A26]">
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

          {/* LOGOUT BUTTON */}
          <button
            type="button"
            onClick={() => setShowLogoutConfirm(true)}
            className="mt-auto flex w-full items-center gap-3 rounded-[15px] border border-[#C73E1D]/20 bg-[#FFF3EF] px-4 py-3 text-left text-sm font-semibold text-[#C73E1D] transition hover:bg-[#FFE2D9]"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white">
              <LogOut size={18} />
            </span>

            <span className="flex-1">
              <span className="block">Switch Account / Log Out</span>
              <span className="mt-1 block text-[10px] font-normal opacity-55">
                
              </span>
            </span>

            <ChevronRight size={18} />
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <section className="min-w-0 rounded-[20px] bg-white/55 p-4 sm:p-6">
          {/* TOP BAR */}
          <div className="mb-6 flex items-center justify-end gap-3">
            <button
              onClick={() => setNotificationOpen((current) => !current)}
              className="relative flex h-11 w-11 items-center justify-center rounded-xl bg-[#2D2A26] text-white"
              aria-label="Open notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C73E1D] px-1 text-[10px] font-bold text-white">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </button>

            <button
              onClick={() => {
                setNameDraft(displayName === "Student" ? "" : displayName);
                setEditingName(false);
                setModal("profile");
              }}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EFE3CC]"
              aria-label="Student profile"
            >
              <UserRound size={20} />
            </button>
          </div>

          {/* NOTIFICATION PANEL */}
          {notificationOpen && (
            <section className="mb-6 rounded-[18px] border border-[#2D2A26]/10 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold">Notifications</h2>
                  <p className="text-xs opacity-60">
                    {unreadCount} unread notification(s)
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={markAllNotificationsRead}
                    disabled={unreadCount === 0}
                    className="text-xs font-semibold text-[#C73E1D] disabled:opacity-40"
                  >
                    Mark all read
                  </button>

                  <button
                    onClick={() => setNotificationOpen(false)}
                    aria-label="Close notifications"
                  >
                    <X size={19} />
                  </button>
                </div>
              </div>

              {notificationsLoading ? (
                <p className="py-6 text-center text-sm opacity-60">
                  Loading notifications...
                </p>
              ) : notifications.length === 0 ? (
                <p className="py-6 text-center text-sm opacity-60">
                  No notifications yet.
                </p>
              ) : (
                <div className="mt-4 max-h-[350px] space-y-3 overflow-y-auto">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => markNotificationRead(item.id)}
                      className={`block w-full rounded-xl p-3 text-left transition ${
                        item.is_read
                          ? "bg-[#F0E8DC]/60"
                          : "bg-[#FFD5C6] hover:bg-[#FBC5B2]"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Bell size={17} className="mt-1 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-semibold">
                              {item.title}
                            </h3>
                            {!item.is_read && (
                              <span className="shrink-0 rounded-full bg-[#C73E1D] px-2 py-1 text-[9px] font-bold text-white">
                                NEW
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs leading-5">
                            {item.message}
                          </p>
                          <p className="mt-2 text-[10px] opacity-50">
                            {item.is_read ? "Read" : "Tap to mark as read"}
                          </p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <p className="mt-3 text-[10px] opacity-50">
                Your read status is saved in this browser.
              </p>
            </section>
          )}

          {/* HOME */}
          {activeTab === "Home" && (
            <div>
              <header>
                <p className="text-xs opacity-60">Home</p>
                <h1 className="mt-2 text-2xl font-bold">
                  {dashboardContent.welcome_title.replace(
                    /welcome back!?/i,
                    `Welcome back, ${firstName}!`
                  )}
                </h1>
                <p className="mt-1 text-sm opacity-70">
                  {dashboardContent.welcome_message}
                </p>
              </header>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-[22px] bg-[#EFE3CC] p-5">
                <div>
                  <h2 className="text-xl font-bold">
                    {dashboardContent.promo_title}
                  </h2>
                  <p className="mt-1 text-sm opacity-60">
                    {dashboardContent.promo_message}
                  </p>
                  <button
                    onClick={() => openTab("Menu")}
                    className="mt-3 rounded-xl bg-[#C73E1D] px-5 py-2 text-sm font-semibold text-white"
                  >
                    Browse Menu
                  </button>
                </div>

                <div className="flex gap-2">
                  {[Soup, Utensils, CakeSlice, CupSoda].map((Icon, index) => (
                    <span
                      key={index}
                      className="flex h-12 w-12 items-center justify-center rounded-full bg-white"
                    >
                      <Icon size={23} />
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <div className="rounded-[17px] bg-[#D3E5CC] p-4">
                  <p className="text-xs">Current Reward Points</p>
                  <p className="mt-2 text-2xl font-bold">
                    {pointsLoading ? "..." : points} pts
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    Updated after cashier confirmation.
                  </p>
                </div>

                <button
                  onClick={() => openTab("History")}
                  className="rounded-[17px] bg-[#FFD5C6] p-4 text-left"
                >
                  <p className="text-xs">My Orders</p>
                  <p className="mt-2 text-2xl font-bold">
                    {orders.length}
                  </p>
                  <p className="mt-1 text-xs opacity-70">
                    View your order history
                  </p>
                </button>
              </div>

              <div className="mt-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Popular today</h2>
                  <button
                    onClick={() => openTab("Menu")}
                    className="text-xs font-medium hover:text-[#C73E1D]"
                  >
                    View all
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {popularTodayItems.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-[18px] bg-[#F0E8DC]/70 p-3"
                    >
                      <FoodImage
                        item={item}
                        className="h-[150px] w-full rounded-[18px]"
                        onImageClick={(url, name) =>
                          setSelectedImage({ url, name })
                        }
                      />
                      <div className="mt-3">
                        <h3 className="font-semibold">{item.name}</h3>
                        <p className="mt-2 min-h-[40px] text-xs leading-5 opacity-65">
                          {item.description}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-bold">
                          ₱{item.price.toFixed(2)}
                        </span>
                        <button onClick={() => addItem(item.id)}>
                          <PlusCircle size={25} />
                        </button>
                      </div>
                    </article>
                  ))}

                  {popularTodayItems.length === 0 && (
                    <p className="col-span-full rounded-xl bg-[#F0E8DC]/70 p-5 text-center text-sm opacity-60">
                      No popular items selected yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* MENU */}
          {activeTab === "Menu" && (
            <div>
              <h1 className="text-3xl font-bold">Menu</h1>
              <p className="mt-1 text-sm opacity-70">
                Choose your favorite food and drinks.
              </p>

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
                {availableCategories.map(({ name, icon: Icon }) => (
                  <button
                    key={name}
                    onClick={() => setActiveCategory(name)}
                    className={`flex min-h-[95px] flex-col items-center justify-center gap-2 rounded-[18px] p-3 ${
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

              {contentLoading && (
                <p className="mt-5 text-center text-sm opacity-60">
                  Loading menu...
                </p>
              )}

              {contentError && (
                <p className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {contentError}
                </p>
              )}

              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xl font-bold">
                    {activeCategory === "All" ? "All Items" : activeCategory}
                  </h2>
                  <span className="text-xs opacity-60">
                    {filteredItems.length} items available
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredItems.map((item) => (
                    <article
                      key={item.id}
                      className="overflow-hidden rounded-[22px] bg-[#F0E8DC]/70 p-3"
                    >
                      <FoodImage
                        item={item}
                        className="h-[150px] w-full rounded-[18px]"
                        onImageClick={(url, name) =>
                          setSelectedImage({ url, name })
                        }
                      />

                      <div className="px-1 pb-1 pt-3">
                        <span className="text-xs opacity-60">
                          {item.category}
                        </span>
                        <h3 className="mt-2 text-sm font-semibold">
                          {item.name}
                        </h3>
                        <p className="mt-1 min-h-[36px] text-xs leading-5 opacity-65">
                          {item.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xl font-bold">
                            ₱{item.price.toFixed(2)}
                          </span>
                          <button onClick={() => addItem(item.id)}>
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
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* CHECKOUT */}
          {activeTab === "Checkout" && (
            <div>
              <h1 className="text-3xl font-bold">Checkout</h1>
              <p className="mt-1 text-sm opacity-70">
                Review your order before submitting.
              </p>

              <div className="mt-7 rounded-[25px] bg-[#EFEADE] p-5 sm:p-7">
                <h2 className="mb-5 text-xl font-semibold">Order Details</h2>

                <div className="space-y-5">
                  {cartItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-4 border-b border-[#2D2A26]/10 pb-4"
                    >
                      <FoodImage
                        item={item}
                        className="h-16 w-16 shrink-0 rounded-[15px]"
                        onImageClick={(url, name) =>
                          setSelectedImage({ url, name })
                        }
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
                        >
                          <Minus size={15} />
                        </button>
                        <span className="min-w-6 text-center font-semibold">
                          {cart[item.id]}
                        </span>
                        <button
                          onClick={() => changeQuantity(item.id, 1)}
                          className="rounded-lg bg-white p-2"
                        >
                          <Plus size={15} />
                        </button>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="ml-1 text-[#C73E1D]"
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
                      <ShoppingBag size={40} className="mx-auto opacity-40" />
                      <p className="mt-3 font-semibold">Your order is empty</p>
                      <button
                        onClick={() => openTab("Menu")}
                        className="mt-4 rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white"
                      >
                        Back to Menu
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-7 rounded-[22px] bg-[#D3E5CC] p-5">
                <div className="flex items-center gap-3">
                  <Receipt size={30} />
                  <div>
                    <h2 className="text-lg font-bold">Pay at the Cashier</h2>
                    <p className="mt-1 text-sm opacity-70">
                      Your order will remain pending until the cashier confirms it.
                    </p>
                  </div>
                </div>

                <ol className="mt-4 list-inside list-decimal space-y-2 text-sm">
                  <li>Submit your order.</li>
                  <li>Proceed to the cashier.</li>
                  <li>Pay the total amount.</li>
                  <li>Wait for cashier confirmation.</li>
                  <li>Your reward points will be added after confirmation.</li>
                </ol>
              </div>

              <div className="mt-6 rounded-[20px] bg-[#EFEADE] p-5">
                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold">TOTAL TO PAY</span>
                  <span className="text-2xl font-bold">
                    ₱{cartTotal.toFixed(2)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => void placeOrder()}
                disabled={cartCount === 0 || checkoutLoading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-[18px] bg-[#C73E1D] px-5 py-4 text-lg font-semibold text-white disabled:opacity-40"
              >
                {checkoutLoading ? (
                  <>
                    <Loader2 size={21} className="animate-spin" />
                    Submitting Order...
                  </>
                ) : (
                  <>
                    Submit Order
                    <CheckCircle2 size={21} />
                  </>
                )}
              </button>

              <button
                onClick={() => openTab("Menu")}
                className="mt-3 w-full rounded-[18px] bg-[#EFEADE] px-5 py-4 font-semibold"
              >
                Back to Menu
              </button>
            </div>
          )}

          {/* REWARDS */}
          {activeTab === "Rewards" && (
            <div>
              <h1 className="text-3xl font-bold">Rewards</h1>
              <p className="mt-1 text-sm opacity-60">
                Earn points from purchases confirmed by the cashier.
              </p>

              <div className="mt-7 rounded-[18px] bg-[#FFD5C6] p-5">
                <p className="text-xs">Your reward points</p>
                <p className="mt-2 text-3xl font-bold">
                  {pointsLoading ? "Loading..." : `${points} pts`}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4">
                  <button
                    onClick={() => {
                      void loadPoints();
                      void loadRedemptions();
                    }}
                    className="flex items-center gap-2 text-xs font-semibold"
                  >
                    <RefreshCw size={14} />
                    Refresh points
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPendingRewardAfterPin(null);
                      setPinError("");
                      setCurrentPinDraft("");
                      setNewPinDraft("");
                      setConfirmPinDraft("");
                      setPinSetupModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#C73E1D] hover:bg-white"
                  >
                    <Lock size={13} />
                    {hasRedemptionPin ? "Change Redemption PIN" : "Set Up Redemption PIN"}
                  </button>
                </div>
              </div>

              <div className="mt-7">
                <h2 className="text-xl font-semibold">Available Rewards</h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {rewards.map((reward) => {
                    const canRedeem = points >= reward.points;
                    const isRedeeming = redeemingId === reward.id;

                    return (
                      <article
                        key={reward.id}
                        className={`flex flex-col rounded-[20px] ${reward.background} p-4`}
                      >
                        <RewardImage
                          reward={reward}
                          onImageClick={(url, name) => setSelectedImage({ url, name })}
                        />
                        <h3 className="mt-3 text-center text-sm font-semibold">
                          {reward.name}
                        </h3>
                        {reward.description && (
                          <p className="mt-2 text-center text-xs opacity-70">
                            {reward.description}
                          </p>
                        )}
                        <div className="mt-4 text-center text-sm font-bold">
                          {reward.points} pts
                        </div>

                        <button
                          type="button"
                          disabled={!canRedeem || Boolean(redeemingId)}
                          onClick={() => openRedeemFlow(reward)}
                          className={`mt-3 w-full rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                            canRedeem
                              ? "bg-[#C73E1D] text-white hover:bg-[#A83218]"
                              : "cursor-not-allowed bg-black/10 text-[#2D2A26]/50"
                          }`}
                        >
                          {isRedeeming
                            ? "Redeeming..."
                            : canRedeem
                            ? "Redeem Reward"
                            : `Need ${reward.points - points} more pts`}
                        </button>
                      </article>
                    );
                  })}

                  {rewards.length === 0 && (
                    <p className="col-span-full rounded-xl bg-[#EFE3CC] p-5 text-center text-sm opacity-60">
                      No rewards are currently available.
                    </p>
                  )}
                </div>
              </div>

              {/* MY REWARD VOUCHERS */}
              {redemptions.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-xl font-semibold">My Reward Vouchers</h2>
                  <p className="mt-1 text-xs opacity-60">
                    Show your Pending Claim voucher code to the cashier to receive your reward.
                  </p>

                  <div className="mt-4 space-y-3">
                    {redemptions.map((voucher) => (
                      <div
                        key={voucher.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EFEADE] p-4"
                      >
                        <div>
                          <span className="rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-bold text-[#C73E1D]">
                            {voucher.voucher_code}
                          </span>
                          <h3 className="mt-2 text-sm font-bold">
                            {voucher.reward_name}
                          </h3>
                          <p className="text-xs opacity-60">
                            {voucher.points_spent} pts ·{" "}
                            {new Date(voucher.created_at).toLocaleString()}
                          </p>
                        </div>

                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                            voucher.status === "claimed"
                              ? "bg-green-100 text-green-700"
                              : voucher.status === "cancelled"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {voucher.status === "pending"
                            ? "Pending Claim"
                            : voucher.status === "claimed"
                            ? "Claimed"
                            : "Cancelled"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-7 rounded-[18px] bg-[#EFEADE] p-4">
                <div className="flex items-center gap-2">
                  <Gift size={19} />
                  <p className="text-sm font-semibold">How to earn points</p>
                </div>
                <p className="mt-2 text-xs leading-5 opacity-70">
                  Earn 1 reward point for every ₱10 spent. Points are added
                  after the cashier confirms your payment.
                </p>
              </div>
            </div>
          )}

          {/* ORDER HISTORY */}
          {activeTab === "History" && (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-bold">Order History</h1>
                  <p className="mt-1 text-sm opacity-70">
                    Check the status of your orders.
                  </p>
                </div>

                <button
                  onClick={() => {
                    void loadOrders();
                    void loadPoints();
                  }}
                  className="flex items-center gap-2 rounded-xl bg-[#EFE3CC] px-4 py-2 text-sm font-semibold"
                >
                  <RefreshCw size={16} />
                  Refresh
                </button>
              </div>

              {ordersLoading && orders.length === 0 && (
                <div className="py-12 text-center">
                  <Loader2 className="mx-auto animate-spin" />
                  <p className="mt-3 text-sm opacity-60">
                    Loading your orders...
                  </p>
                </div>
              )}

              {!ordersLoading && orders.length === 0 && (
                <div className="mt-7 rounded-[20px] bg-[#EFEADE] py-12 text-center">
                  <History size={42} className="mx-auto opacity-40" />
                  <h2 className="mt-3 font-semibold">No orders yet</h2>
                  <p className="mt-1 text-sm opacity-60">
                    Your submitted orders will appear here.
                  </p>
                  <button
                    onClick={() => openTab("Menu")}
                    className="mt-5 rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Browse Menu
                  </button>
                </div>
              )}

              <div className="mt-6 space-y-4">
                {orders.map((order) => {
                  const status = getOrderStatus(order.status);
                  const StatusIcon = status.icon;

                  return (
                    <article
                      key={order.id}
                      className="rounded-[20px] bg-[#EFEADE] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="text-xs opacity-60">Order ID</p>
                          <p className="mt-1 break-all text-sm font-bold">
                            {order.id}
                          </p>
                          <p className="mt-2 text-xs opacity-60">
                            {order.created_at
                              ? new Date(order.created_at).toLocaleString()
                              : "Date unavailable"}
                          </p>
                        </div>

                        <span
                          className={`flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold ${status.className}`}
                        >
                          <StatusIcon size={14} />
                          {status.label}
                        </span>
                      </div>

                      {order.items && order.items.length > 0 && (
                        <div className="mt-4 space-y-2 border-t border-[#2D2A26]/10 pt-4">
                          {order.items.map((item, index) => (
                            <div
                              key={`${order.id}-${index}`}
                              className="flex justify-between gap-3 text-sm"
                            >
                              <span>
                                {item.quantity} × {item.item_name}
                              </span>
                              <span className="font-semibold">
                                ₱{Number(
                                  item.line_total ??
                                  item.unit_price * item.quantity
                                ).toFixed(2)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4 flex items-center justify-between border-t border-[#2D2A26]/10 pt-4">
                        <span className="text-sm font-semibold">Total</span>
                        <span className="text-lg font-bold">
                          ₱{Number(order.total_amount).toFixed(2)}
                        </span>
                      </div>

                      {status.label === "Pending" && (
                        <p className="mt-3 rounded-xl bg-yellow-100 p-3 text-xs text-yellow-800">
                          Your order is waiting for cashier confirmation.
                          Points have not been added yet.
                        </p>
                      )}

                      {status.label === "Successful" && (
                        <p className="mt-3 rounded-xl bg-green-100 p-3 text-xs text-green-800">
                          Your order has been confirmed. Your eligible reward
                          points should now be reflected in your account.
                        </p>
                      )}

                      {status.label === "Cancelled" && (
                        <p className="mt-3 rounded-xl bg-red-100 p-3 text-xs text-red-800">
                          This order was cancelled.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* RIGHT PANEL */}
        <aside className="flex min-w-0 flex-col rounded-[20px] bg-white/55 p-4 sm:p-5">
          {(activeTab === "Home" || activeTab === "Menu") && (
            <>
              <div className="rounded-[18px] bg-[#F9DA8A] p-4">
                <h2 className="text-lg font-bold">
                  Earn points on every order
                </h2>
                <p className="mt-2 text-xs">
                  Points are added after payment confirmation.
                </p>
                <button
                  onClick={() => openTab("Rewards")}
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
                  <div key={item.id} className="flex items-center gap-3">
                    <FoodImage
                      item={item}
                      className="h-14 w-14 shrink-0 rounded-xl"
                      onImageClick={(url, name) =>
                        setSelectedImage({ url, name })
                      }
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {item.name}
                      </p>
                      <p className="mt-1 text-sm font-bold">
                        ₱{item.price.toFixed(2)}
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
                    <ShoppingBag size={32} className="mx-auto opacity-40" />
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
                <h3 className="font-semibold">Order Summary</h3>
                <span className="text-lg font-bold">
                  ₱{cartTotal.toFixed(2)}
                </span>
              </div>

              <p className="mt-2 text-xs opacity-60">
                Pay at the cashier after submitting your order.
              </p>

              <button
                onClick={() => openTab("Checkout")}
                disabled={cartCount === 0}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-[15px] bg-[#2D2A26] px-4 py-3 text-sm font-semibold text-white disabled:opacity-40"
              >
                Go to checkout
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {activeTab === "Checkout" && (
            <>
              <h2 className="text-2xl font-semibold">Summary</h2>

              <div className="mt-7 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-70">Subtotal</span>
                  <span className="font-semibold">
                    ₱{cartTotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm opacity-70">Items</span>
                  <span className="font-semibold">{cartCount}</span>
                </div>

                <div className="border-t border-dashed border-[#2D2A26]/40 pt-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-semibold">TOTAL</span>
                    <span className="text-2xl font-bold">
                      ₱{cartTotal.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-xl bg-[#D3E5CC] p-4">
                <p className="text-sm font-semibold">Payment at Cashier</p>
                <p className="mt-1 text-xs opacity-70">
                  Your order remains pending until the cashier confirms it.
                </p>
              </div>

              <div className="mt-auto space-y-3 pt-8">
                <button
                  onClick={() => void placeOrder()}
                  disabled={cartCount === 0 || checkoutLoading}
                  className="w-full rounded-[15px] bg-[#C73E1D] px-4 py-4 text-sm font-semibold text-white disabled:opacity-40"
                >
                  {checkoutLoading ? "Submitting..." : "Submit Order"}
                </button>

                <button
                  onClick={() => openTab("Menu")}
                  className="w-full rounded-[15px] bg-[#EFEADE] px-4 py-4 text-sm font-semibold"
                >
                  Back to Menu
                </button>
              </div>
            </>
          )}

          {activeTab === "Rewards" && (
            <>
              <h2 className="text-xl font-bold">Reward Information</h2>

              <div className="mt-5 rounded-[18px] bg-[#FFD5C6] p-4">
                <Star size={27} />
                <p className="mt-3 text-sm font-bold">
                  Your current points
                </p>
                <p className="mt-2 text-3xl font-bold">
                  {pointsLoading ? "..." : points} pts
                </p>
              </div>

              <div className="mt-5 rounded-[18px] bg-[#D3E5CC] p-4">
                <Gift size={25} />
                <p className="mt-3 text-sm font-bold">Earn more points</p>
                <p className="mt-2 text-xs leading-5">
                  Earn 1 point for every ₱10 spent after payment confirmation.
                </p>
              </div>

              <button
                onClick={() => openTab("Home")}
                className="mt-auto w-full rounded-[15px] bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white"
              >
                Done
              </button>
            </>
          )}

          {activeTab === "History" && (
            <>
              <h2 className="text-xl font-bold">Order Updates</h2>

              <div className="mt-5 rounded-[18px] bg-[#F9DA8A] p-4">
                <Clock size={25} />
                <p className="mt-3 text-sm font-bold">Pending orders</p>
                <p className="mt-2 text-2xl font-bold">
                  {orders.filter(
                    (order) =>
                      !["completed", "confirmed", "paid", "cancelled"].includes(
                        order.status.toLowerCase()
                      )
                  ).length}
                </p>
              </div>

              <div className="mt-5 rounded-[18px] bg-[#D3E5CC] p-4">
                <CheckCircle2 size={25} />
                <p className="mt-3 text-sm font-bold">Successful orders</p>
                <p className="mt-2 text-2xl font-bold">
                  {orders.filter((order) =>
                    ["completed", "confirmed", "paid"].includes(
                      order.status.toLowerCase()
                    )
                  ).length}
                </p>
              </div>

              <button
                onClick={() => {
                  void loadOrders();
                  void loadPoints();
                }}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#2D2A26] px-4 py-3 text-sm font-semibold text-white"
              >
                <RefreshCw size={16} />
                Refresh updates
              </button>
            </>
          )}
        </aside>
      </div>

      {/* REDEEM REWARD + ENTER PIN MODAL */}
      {confirmReward && (
        <div
          className="fixed inset-0 z-[130] flex items-center justify-center bg-[#2D2A26]/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !redeemingId) {
              setConfirmReward(null);
              setPinInput("");
              setPinError("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="redeem-reward-title"
            className="w-full max-w-sm rounded-[24px] bg-[#F9F5EF] p-6 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFD5C6] text-[#C73E1D]">
              <Lock size={30} />
            </div>

            <h2 id="redeem-reward-title" className="mt-4 text-xl font-bold">
              Enter Redemption PIN
            </h2>

            <p className="mt-2 text-sm leading-6 opacity-75">
              Redeeming <strong>{confirmReward.name}</strong> for{" "}
              <strong>{confirmReward.points} pts</strong>.
            </p>

            <div className="mt-4 text-left">
              <label className="mb-1.5 block text-xs font-semibold">
                Your 4–6 Digit PIN
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value.replace(/\D/g, ""));
                  setPinError("");
                }}
                placeholder="••••"
                autoFocus
                className="w-full rounded-xl border border-[#2D2A26]/20 bg-white px-4 py-3 text-center text-xl font-bold tracking-[0.4em] outline-none focus:border-[#C73E1D]"
              />
              {pinError && (
                <p className="mt-2 text-xs font-semibold text-red-600">
                  {pinError}
                </p>
              )}
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={Boolean(redeemingId)}
                onClick={() => {
                  setConfirmReward(null);
                  setPinInput("");
                  setPinError("");
                }}
                className="rounded-xl bg-[#EFE3CC] px-4 py-3 text-sm font-semibold disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(redeemingId) || pinInput.length < 4}
                onClick={() => void handleRedeemReward(confirmReward)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {redeemingId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Verifying...
                  </>
                ) : (
                  "Confirm Redeem"
                )}
              </button>
            </div>
          </section>
        </div>
      )}

      {/* SET UP / CHANGE REDEMPTION PIN MODAL */}
      {pinSetupModalOpen && (
        <div
          className="fixed inset-0 z-[135] flex items-center justify-center bg-[#2D2A26]/65 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !savingPin) {
              setPinSetupModalOpen(false);
              setPendingRewardAfterPin(null);
              setPinError("");
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="setup-pin-title"
            className="w-full max-w-sm rounded-[24px] bg-[#F9F5EF] p-6 shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D3E5CC] text-[#2D2A26]">
              <Lock size={30} />
            </div>

            <h2 id="setup-pin-title" className="mt-4 text-center text-xl font-bold">
              {hasRedemptionPin ? "Change Redemption PIN" : "Set Up Redemption PIN"}
            </h2>

            <p className="mt-2 text-center text-xs leading-5 opacity-70">
              {hasRedemptionPin
                ? "Enter your current PIN and choose a new 4–6 digit PIN."
                : "Create a 4–6 digit PIN to protect your reward points before redeeming."}
            </p>

            <form onSubmit={(e) => void handleSavePin(e)} className="mt-4 space-y-3">
              {hasRedemptionPin && (
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    Current PIN
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={currentPinDraft}
                    onChange={(e) =>
                      setCurrentPinDraft(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="••••"
                    className="w-full rounded-xl border border-[#2D2A26]/15 bg-white px-4 py-2.5 text-center text-lg font-bold tracking-[0.35em] outline-none focus:border-[#C73E1D]"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  New PIN (4–6 digits)
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={newPinDraft}
                  onChange={(e) =>
                    setNewPinDraft(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="••••"
                  className="w-full rounded-xl border border-[#2D2A26]/15 bg-white px-4 py-2.5 text-center text-lg font-bold tracking-[0.35em] outline-none focus:border-[#C73E1D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">
                  Confirm New PIN
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={confirmPinDraft}
                  onChange={(e) =>
                    setConfirmPinDraft(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="••••"
                  className="w-full rounded-xl border border-[#2D2A26]/15 bg-white px-4 py-2.5 text-center text-lg font-bold tracking-[0.35em] outline-none focus:border-[#C73E1D]"
                />
              </div>

              {pinError && (
                <p className="text-center text-xs font-semibold text-red-600">
                  {pinError}
                </p>
              )}

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  disabled={savingPin}
                  onClick={() => {
                    setPinSetupModalOpen(false);
                    setPendingRewardAfterPin(null);
                    setPinError("");
                  }}
                  className="rounded-xl bg-[#EFE3CC] px-4 py-3 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={savingPin}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {savingPin ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save PIN"
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogoutConfirm && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center bg-[#2D2A26]/70 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowLogoutConfirm(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-md rounded-[26px] bg-[#F9F5EF] p-6 shadow-2xl sm:p-8"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFE2D9] text-[#C73E1D]">
              <LogOut size={30} />
            </div>

            <div className="mt-5 text-center">
              <h2 id="logout-title" className="text-2xl font-bold">
                Log out of KainTap?
              </h2>

              <p className="mt-3 text-sm leading-6 text-[#2D2A26]/65">
                Are you sure you want to end your current student session?
                You will return to the welcome screen.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowLogoutConfirm(false)}
                className="rounded-xl bg-[#EFE3CC] px-4 py-3 text-sm font-semibold transition hover:bg-[#E5D8C2]"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={confirmLogout}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A83218]"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          </section>
        </div>
      )}

      {/* NOTICE MODAL */}
      {noticeModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-[#2D2A26]/60 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="notice-title"
            className="w-full max-w-sm rounded-[24px] bg-[#F9F5EF] p-6 text-center shadow-2xl"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#D3E5CC]">
              <CheckCircle2 size={32} />
            </div>

            <h2 id="notice-title" className="mt-4 text-xl font-bold">
              KainTap Notification
            </h2>

            <p className="mt-3 text-sm leading-6 opacity-70">{notice}</p>

            <button
              onClick={() => {
                setNoticeModalOpen(false);
                setNotice("");
              }}
              className="mt-6 w-full rounded-xl bg-[#C73E1D] px-5 py-3 font-semibold text-white"
            >
              Okay
            </button>
          </section>
        </div>
      )}

      {/* PROFILE / CART MODAL */}
      {modal && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2D2A26]/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !savingName) {
              setModal(null);
              setEditingName(false);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-[24px] bg-[#F9F5EF] p-6 shadow-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">
                {modal === "cart" ? "Your Cart" : "Student Profile"}
              </h2>

              <button
                onClick={() => {
                  if (savingName) return;
                  setModal(null);
                  setEditingName(false);
                }}
                aria-label="Close modal"
                className="rounded-full p-2 hover:bg-black/5"
              >
                <X />
              </button>
            </div>

            {/* EDITABLE PROFILE */}
            {modal === "profile" && (
              <div className="mt-6">
                <div className="rounded-2xl bg-[#D3E5CC] p-5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white">
                      <UserRound size={24} />
                    </div>
                    <div>
                      <h3 className="font-semibold">Student Information</h3>
                      <p className="text-xs opacity-60">
                        Manage your student profile
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold">
                    Student ID Number
                  </label>
                  <input
                    value={studentId || "Guest"}
                    readOnly
                    className="w-full rounded-xl border border-[#2D2A26]/15 bg-[#EFEADE] px-4 py-3 font-semibold tracking-widest"
                  />
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    readOnly={!editingName}
                    maxLength={100}
                    placeholder="Enter your full name"
                    className={`w-full rounded-xl border border-[#2D2A26]/15 px-4 py-3 outline-none focus:border-[#C73E1D] ${
                      editingName ? "bg-white" : "bg-[#EFEADE]"
                    }`}
                  />
                  <p className="mt-2 text-xs opacity-50">
                    {editingName
                      ? "Enter your correct full name, then save your changes."
                      : "Select Edit Name to update your registered name."}
                  </p>
                </div>

                {!editingName ? (
                  <button
                    onClick={() => {
                      setNameDraft(
                        displayName === "Student" ? "" : displayName
                      );
                      setEditingName(true);
                    }}
                    disabled={!studentId}
                    className="mt-5 w-full rounded-xl bg-[#2D2A26] px-5 py-3 font-semibold text-white disabled:opacity-40"
                  >
                    Edit Name
                  </button>
                ) : (
                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <button
                      onClick={() => {
                        setEditingName(false);
                        setNameDraft(displayName === "Student" ? "" : displayName);
                      }}
                      disabled={savingName}
                      className="rounded-xl bg-[#EFE3CC] px-4 py-3 font-semibold disabled:opacity-50"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={() => void saveStudentName()}
                      disabled={savingName || nameDraft.trim().length < 2}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      {savingName ? (
                        <>
                          <Loader2 size={17} className="animate-spin" />
                          Saving...
                        </>
                      ) : (
                        "Save Changes"
                      )}
                    </button>
                  </div>
                )}

                {!editingName && (
                  <button
                    onClick={() => setModal(null)}
                    className="mt-3 w-full rounded-xl bg-[#C73E1D] px-5 py-3 font-semibold text-white"
                  >
                    Close
                  </button>
                )}
              </div>
            )}

            {/* CART MODAL */}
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
                        onImageClick={(url, name) =>
                          setSelectedImage({ url, name })
                        }
                      />

                      <div className="min-w-0 flex-1">
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-sm opacity-60">
                          ₱{item.price.toFixed(2)} each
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
                      Your cart is empty.
                    </p>
                  )}
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#2D2A26]/15 pt-4 text-lg font-bold">
                  <span>Total</span>
                  <span>₱{cartTotal.toFixed(2)}</span>
                </div>

                <p className="mt-2 text-sm opacity-60">
                  Payment will be made at the cashier.
                </p>

                <button
                  onClick={() => {
                    setModal(null);
                    openTab("Checkout");
                  }}
                  disabled={!cartCount}
                  className="mt-5 w-full rounded-xl bg-[#C73E1D] py-4 font-semibold text-white disabled:opacity-40"
                >
                  Proceed to checkout
                </button>
              </>
            )}
          </section>
        </div>
      )}

      {/* ENLARGED MENU IMAGE */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setSelectedImage(null);
            }
          }}
        >
          <div className="relative w-full max-w-4xl">
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close enlarged image"
              className="absolute -right-2 -top-12 rounded-full bg-white/15 p-2 text-white"
            >
              <X size={25} />
            </button>

            <img
              src={selectedImage.url}
              alt={selectedImage.name}
              className="max-h-[80vh] w-full rounded-2xl object-contain"
            />

            <p className="mt-4 text-center text-lg font-semibold text-white">
              {selectedImage.name}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}