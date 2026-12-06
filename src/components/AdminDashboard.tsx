import {
  useCallback,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  LayoutDashboard,
  Utensils,
  Gift,
  Megaphone,
  LogOut,
  ShieldCheck,
  Pencil,
  Trash2,
  X,
  Save,
  Loader2,
  ArrowLeft,
  Eye,
  EyeOff,
  Star,
  ImagePlus,
  ChevronDown,
  ClipboardCheck,
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertTriangle,
  Folder,
  FolderOpen,
  Plus,
  PlusCircle,
  ChevronRight,
} from "lucide-react";

import { supabase } from "../supabaseClient";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

// ==========================================
// TYPES
// ==========================================

type DashboardContent = {
  welcome_title: string;
  welcome_message: string;
  promo_title: string;
  promo_message: string;
};

type MenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
  is_popular_today: boolean;
};

type Reward = {
  id: number;
  name: string;
  description: string | null;
  category: string;
  points_cost: number;
  icon: string | null;
  image_url: string | null;
  is_available: boolean;
};

type Announcement = {
  id: number;
  title: string;
  message: string;
  is_published: boolean;
  created_at: string;
};

type PendingOrder = {
  id: string;
  student_uuid: string;
  total_amount: number;
  status: string;
  payment_method: string | null;
  created_at: string;
  students: {
    student_id: string;
    full_name: string | null;
  } | null;
  order_items: {
    id: number;
    item_name: string;
    unit_price: number;
    quantity: number;
    line_total: number;
  }[];
};

type PendingVoucher = {
  id: string;
  voucher_code: string;
  reward_name: string;
  points_spent: number;
  status: string;
  created_at: string;
  students: {
    student_id: string;
    full_name: string | null;
  } | null;
};

type Section =
  | "home"
  | "menu"
  | "rewards"
  | "announcements"
  | "checkouts";

type Props = {
  adminEmail: string;
  onLogout: () => void;
};

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
};

type ConfirmationDialog = {
  title: string;
  message: string;
  confirmText: string;
  onConfirm: () => Promise<void>;
};

// ==========================================
// DEFAULT VALUES
// ==========================================

const emptyDashboardContent: DashboardContent = {
  welcome_title: "Welcome back!",
  welcome_message: "What would you like to eat today?",
  promo_title: "Hungry? Start your order",
  promo_message: "Find something delicious today.",
};

const MENU_CATEGORIES = [
  "Meals",
  "Drinks",
  "Coffee",
  "Pastries",
  "Desserts",
  "Snacks",
  "Others",
];

const REWARD_CATEGORIES = [
  "Meals",
  "Drinks",
  "Coffee",
  "Pastries",
  "Desserts",
  "Snacks",
  "Others",
];

const emptyMenu = {
  name: "",
  description: "",
  price: "",
  category: "Meals",
  image_url: "",
  is_available: true,
  is_popular_today: false,
};

const emptyReward = {
  name: "",
  description: "",
  category: "Meals",
  points_cost: "",
  icon: "gift",
  image_url: "",
  is_available: true,
};

const emptyAnnouncement = {
  title: "",
  message: "",
  is_published: true,
};

// ==========================================
// HELPERS
// ==========================================

function groupByCategory<T extends { category?: string | null }>(
  items: T[]
): Record<string, T[]> {
  return items.reduce<Record<string, T[]>>((groups, item) => {
    const category = item.category?.trim() || "Others";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(item);

    return groups;
  }, {});
}

function sortCategories(
  categories: string[],
  categoryOrder: string[]
): string[] {
  return [...categories].sort((a, b) => {
    const indexA = categoryOrder.indexOf(a);
    const indexB = categoryOrder.indexOf(b);

    if (indexA === -1 && indexB === -1) {
      return a.localeCompare(b);
    }

    if (indexA === -1) return 1;
    if (indexB === -1) return -1;

    return indexA - indexB;
  });
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

// ==========================================
// COMPONENT
// ==========================================

export default function AdminDashboard({
  adminEmail,
  onLogout,
}: Props) {
  const [menuModal, setMenuModal] = useState<
  "add" | "existing" | null
>(null);
  const [rewardModal, setRewardModal] = useState<
    "add" | "existing" | null
  >(null);
  const [section, setSection] = useState<Section>("home");
  const [selectedMenuCategory, setSelectedMenuCategory] =
  useState("All Items");
  const [selectedRewardCategory, setSelectedRewardCategory] =
    useState("All Items");
  const [pendingOrders, setPendingOrders] = useState<PendingOrder[]>([]);
  const [pendingVouchers, setPendingVouchers] = useState<PendingVoucher[]>([]);
  const [confirmingOrderId, setConfirmingOrderId] = useState<string | null>(
    null
  );
  const [confirmingVoucherId, setConfirmingVoucherId] = useState<string | null>(
    null
  );

  const [dashboardContent, setDashboardContent] =
    useState<DashboardContent>(emptyDashboardContent);

  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);

  const [menuForm, setMenuForm] = useState(emptyMenu);
  const [menuImageFile, setMenuImageFile] = useState<File | null>(null);
  const [menuImagePreview, setMenuImagePreview] = useState("");

  const [rewardForm, setRewardForm] = useState(emptyReward);
  const [rewardImageFile, setRewardImageFile] = useState<File | null>(null);
  const [rewardImagePreview, setRewardImagePreview] = useState("");

  const [announcementForm, setAnnouncementForm] =
    useState(emptyAnnouncement);

  // Custom confirmation modal
  const [confirmationDialog, setConfirmationDialog] =
    useState<ConfirmationDialog | null>(null);

  const [dialogBusy, setDialogBusy] = useState(false);

  // ==========================================
  // API REQUEST
  // ==========================================

  const request = useCallback(
    async <T,>(
      path: string,
      options: RequestInit = {}
    ): Promise<ApiResponse<T>> => {
      const token = localStorage.getItem("token");

      if (!token) {
        throw new Error(
          "Your login token is missing. Please log in again."
        );
      }

      const headers = new Headers(options.headers);

      headers.set("Authorization", `Bearer ${token}`);

      if (options.body && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
      }

      let response: Response;

      try {
        response = await fetch(`${API_URL}${path}`, {
          ...options,
          headers,
        });
      } catch {
        throw new Error(
          "Cannot connect to the KainTap server. Make sure your backend is running."
        );
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          throw new Error(
            data.message ||
              "Your admin session is invalid or expired. Please log in again."
          );
        }

        throw new Error(
          data.message || `Request failed (${response.status}).`
        );
      }

      return data as ApiResponse<T>;
    },
    []
  );

  // ==========================================
  // LOAD DATA
  // ==========================================

  const loadData = useCallback(
    async (showLoader = true) => {
      if (showLoader) {
        setLoading(true);
      }

      setError("");

      try {
        const [
          menuResult,
          rewardResult,
          announcementResult,
          contentResult,
          orderResult,
          voucherResult,
        ] = await Promise.all([
          request<MenuItem[]>("/api/admin/menu-items"),
          request<Reward[]>("/api/admin/rewards"),
          request<Announcement[]>("/api/admin/announcements"),
          request<DashboardContent>("/api/admin/dashboard-content"),
          request<PendingOrder[]>("/api/admin/orders/pending"),
          request<PendingVoucher[]>("/api/rewards/admin/pending"),
        ]);

        setMenuItems(menuResult.data || []);
        setRewards(rewardResult.data || []);
        setAnnouncements(announcementResult.data || []);
        setPendingOrders(orderResult.data || []);
        setPendingVouchers(voucherResult.data || []);

        setDashboardContent({
          ...emptyDashboardContent,
          ...(contentResult.data || {}),
        });
      } catch (err) {
        setError(
          getErrorMessage(err, "Unable to load admin data.")
        );
      } finally {
        if (showLoader) {
          setLoading(false);
        }
      }
    },
    [request]
  );

  useEffect(() => {
    void loadData();

    const interval = window.setInterval(() => {
      void loadData(false);
    }, 10000);

    return () => window.clearInterval(interval);
  }, [loadData]);

  // ==========================================
  // CONFIRMATION MODAL HELPERS
  // ==========================================

  const openConfirmation = (
    title: string,
    message: string,
    confirmText: string,
    onConfirm: () => Promise<void>
  ) => {
    setConfirmationDialog({
      title,
      message,
      confirmText,
      onConfirm,
    });
  };

  const closeConfirmation = () => {
    if (dialogBusy) return;
    setConfirmationDialog(null);
  };

  const handleDialogConfirm = async () => {
    if (!confirmationDialog || dialogBusy) return;

    setDialogBusy(true);

    try {
      await confirmationDialog.onConfirm();
      setConfirmationDialog(null);
    } catch (err) {
      setError(
        getErrorMessage(err, "The requested action could not be completed.")
      );
    } finally {
      setDialogBusy(false);
    }
  };

  // ==========================================
  // RESET FORMS
  // ==========================================

  const resetForms = () => {
    setEditingId(null);

    if (menuImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(menuImagePreview);
    }

    if (rewardImagePreview.startsWith("blob:")) {
      URL.revokeObjectURL(rewardImagePreview);
    }

    setMenuForm(emptyMenu);
    setMenuImageFile(null);
    setMenuImagePreview("");

    setRewardForm(emptyReward);
    setRewardImageFile(null);
    setRewardImagePreview("");

    setAnnouncementForm(emptyAnnouncement);
  };

  const openSection = (next: Section) => {
    resetForms();
    setError("");
    setNotice("");
    setSection(next);

    void loadData();
  };

  // ==========================================
  // IMAGE UPLOAD
  // ==========================================

  const uploadImage = async (
    file: File,
    folder: "menu" | "rewards"
  ): Promise<string> => {
    if (!file.type.startsWith("image/")) {
      throw new Error("Please choose a valid image file.");
    }

    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Image size must be 5 MB or less.");
    }

    const extension =
      file.name.split(".").pop()?.toLowerCase() || "jpg";

    const storagePath =
      `${folder}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("menu-images")
      .upload(storagePath, file, {
        cacheControl: "3600",
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      throw new Error(`Image upload failed: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from("menu-images")
      .getPublicUrl(storagePath);

    if (!data.publicUrl) {
      throw new Error("Unable to get the uploaded image URL.");
    }

    return data.publicUrl;
  };

  // ==========================================
  // DASHBOARD CONTENT
  // ==========================================

  const saveDashboardContent = async (event: FormEvent) => {
    event.preventDefault();

    setSaving(true);
    setError("");
    setNotice("");

    try {
      await request("/api/admin/dashboard-content", {
        method: "PUT",
        body: JSON.stringify(dashboardContent),
      });

      setNotice("Student dashboard content updated successfully.");
      await loadData(false);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update dashboard content.")
      );
    } finally {
      setSaving(false);
    }
  };

  // ==========================================
  // MENU MANAGEMENT
  // ==========================================

  const saveMenuItem = async (event: FormEvent) => {
    event.preventDefault();

    if (!menuForm.name.trim()) {
      setError("Please enter a menu item name.");
      return;
    }

    if (
      !Number.isFinite(Number(menuForm.price)) ||
      Number(menuForm.price) <= 0
    ) {
      setError("Please enter a valid menu item price.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      let imageUrl = menuForm.image_url;

      if (menuImageFile) {
        imageUrl = await uploadImage(menuImageFile, "menu");
      }

      const payload = {
        ...menuForm,
        name: menuForm.name.trim(),
        description: menuForm.description.trim() || null,
        image_url: imageUrl || null,
        price: Number(menuForm.price),
        is_available: Boolean(menuForm.is_available),
        is_popular_today: Boolean(menuForm.is_popular_today),
      };

      const path = editingId
        ? `/api/admin/menu-items/${editingId}`
        : "/api/admin/menu-items";

      await request(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setNotice(
        editingId
          ? "Menu item updated successfully."
          : "Menu item added successfully."
      );

      resetForms();
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save menu item."));
    } finally {
      setSaving(false);
    }
  };

  const editMenuItem = (item: MenuItem) => {
    setEditingId(item.id);

    setMenuForm({
      name: item.name,
      description: item.description || "",
      price: String(item.price),
      category: item.category || "Others",
      image_url: item.image_url || "",
      is_available: item.is_available,
      is_popular_today: Boolean(item.is_popular_today),
    });

    setMenuImageFile(null);
    setMenuImagePreview(item.image_url || "");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteMenuItem = (item: MenuItem) => {
    openConfirmation(
      "Delete Menu Item?",
      `Are you sure you want to delete "${item.name}"? This action cannot be undone.`,
      "Delete Item",
      async () => {
        setError("");
        setNotice("");

        await request(`/api/admin/menu-items/${item.id}`, {
          method: "DELETE",
        });

        setNotice("Menu item deleted successfully.");
        await loadData(false);
      }
    );
  };

  const toggleMenuAvailability = async (item: MenuItem) => {
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/menu-items/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_available: !item.is_available,
        }),
      });

      setNotice("Menu availability updated.");
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update item."));
    }
  };

  const togglePopularToday = async (item: MenuItem) => {
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/menu-items/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_popular_today: !item.is_popular_today,
        }),
      });

      setNotice(
        `${item.name} ${
          item.is_popular_today ? "removed from" : "added to"
        } Popular Today.`
      );

      await loadData(false);
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update Popular Today.")
      );
    }
  };

  // ==========================================
  // REWARD MANAGEMENT
  // ==========================================

  const saveReward = async (event: FormEvent) => {
    event.preventDefault();

    if (!rewardForm.name.trim()) {
      setError("Please enter a reward name.");
      return;
    }

    if (
      !Number.isInteger(Number(rewardForm.points_cost)) ||
      Number(rewardForm.points_cost) <= 0
    ) {
      setError("Please enter a valid points cost.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      let imageUrl = rewardForm.image_url;

      if (rewardImageFile) {
        imageUrl = await uploadImage(rewardImageFile, "rewards");
      }

      const payload = {
        ...rewardForm,
        name: rewardForm.name.trim(),
        description: rewardForm.description.trim() || null,
        points_cost: Number(rewardForm.points_cost),
        icon: rewardForm.icon.trim() || "gift",
        image_url: imageUrl || null,
        is_available: Boolean(rewardForm.is_available),
      };

      const path = editingId
        ? `/api/admin/rewards/${editingId}`
        : "/api/admin/rewards";

      await request(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setNotice(
        editingId
          ? "Reward updated successfully."
          : "Reward added successfully."
      );

      resetForms();
      setRewardModal(null);
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save reward."));
    } finally {
      setSaving(false);
    }
  };

  const editReward = (reward: Reward) => {
    setEditingId(reward.id);

    setRewardForm({
      name: reward.name,
      description: reward.description || "",
      category: reward.category || "Others",
      points_cost: String(reward.points_cost),
      icon: reward.icon || "gift",
      image_url: reward.image_url || "",
      is_available: reward.is_available,
    });

    setRewardImageFile(null);
    setRewardImagePreview(reward.image_url || "");
    setRewardModal("add");

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteReward = (reward: Reward) => {
    openConfirmation(
      "Delete Reward?",
      `Are you sure you want to delete "${reward.name}"? This action cannot be undone.`,
      "Delete Reward",
      async () => {
        setError("");
        setNotice("");

        await request(`/api/admin/rewards/${reward.id}`, {
          method: "DELETE",
        });

        setNotice("Reward deleted successfully.");
        await loadData(false);
      }
    );
  };

  const toggleRewardAvailability = async (reward: Reward) => {
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/rewards/${reward.id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_available: !reward.is_available,
        }),
      });

      setNotice("Reward availability updated.");
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update reward."));
    }
  };

  // ==========================================
  // ANNOUNCEMENTS
  // ==========================================

  const saveAnnouncement = async (event: FormEvent) => {
    event.preventDefault();

    if (
      !announcementForm.title.trim() ||
      !announcementForm.message.trim()
    ) {
      setError("Please complete the announcement title and message.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");

    try {
      const payload = {
        ...announcementForm,
        title: announcementForm.title.trim(),
        message: announcementForm.message.trim(),
      };

      const path = editingId
        ? `/api/admin/announcements/${editingId}`
        : "/api/admin/announcements";

      await request(path, {
        method: editingId ? "PUT" : "POST",
        body: JSON.stringify(payload),
      });

      setNotice(
        editingId
          ? "Announcement updated."
          : "Announcement saved successfully."
      );

      resetForms();
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to save announcement."));
    } finally {
      setSaving(false);
    }
  };

  const editAnnouncement = (item: Announcement) => {
    setEditingId(item.id);

    setAnnouncementForm({
      title: item.title,
      message: item.message,
      is_published: item.is_published,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteAnnouncement = (item: Announcement) => {
    openConfirmation(
      "Delete Announcement?",
      `Are you sure you want to delete "${item.title}"? This action cannot be undone.`,
      "Delete Announcement",
      async () => {
        setError("");
        setNotice("");

        await request(`/api/admin/announcements/${item.id}`, {
          method: "DELETE",
        });

        setNotice("Announcement deleted.");
        await loadData(false);
      }
    );
  };

  const toggleAnnouncement = async (item: Announcement) => {
    setError("");
    setNotice("");

    try {
      await request(`/api/admin/announcements/${item.id}`, {
        method: "PUT",
        body: JSON.stringify({
          is_published: !item.is_published,
        }),
      });

      setNotice("Announcement status updated.");
      await loadData(false);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to update announcement."));
    }
  };

  // ==========================================
  // CONFIRM STUDENT CHECKOUT
  // ==========================================

  const confirmCheckout = (order: PendingOrder) => {
    if (confirmingOrderId) return;

    const studentName =
      order.students?.full_name ||
      order.students?.student_id ||
      "Unknown student";

    const estimatedPoints = Math.floor(
      Number(order.total_amount) / 10
    );

    openConfirmation(
      "Confirm Student Checkout?",
      `Student: ${studentName}\n\nOrder total: ₱${Number(
        order.total_amount
      ).toFixed(2)}\n\nReward points after confirmation: ${estimatedPoints}\n\nPlease make sure you have received the student's payment before confirming. The order will be marked as completed.`,
      "Confirm Payment",
      async () => {
        setConfirmingOrderId(order.id);
        setError("");
        setNotice("");

        try {
          const result = await request<{
            points_awarded?: number;
            pointsAwarded?: number;
          }>(`/api/admin/orders/${order.id}/confirm`, {
            method: "POST",
          });

          const awardedPoints = Number(
            result.data?.points_awarded ??
              result.data?.pointsAwarded ??
              estimatedPoints
          );

          setNotice(
            `Checkout confirmed! ${awardedPoints} reward points awarded to ${studentName}.`
          );

          await loadData(false);
        } finally {
          setConfirmingOrderId(null);
        }
      }
    );
  };

  // ==========================================
  // CONFIRM REWARD VOUCHER CLAIM
  // ==========================================

  const confirmRewardVoucher = (voucher: PendingVoucher) => {
    if (confirmingVoucherId) return;

    const studentName =
      voucher.students?.full_name ||
      voucher.students?.student_id ||
      "Unknown student";

    openConfirmation(
      "Confirm Reward Claim?",
      `Voucher Code: ${voucher.voucher_code}\nStudent: ${studentName}\nReward: ${voucher.reward_name}\nPoints Spent: ${voucher.points_spent} pts\n\nPlease make sure you have handed the reward item to the student before confirming.`,
      "Confirm Claim",
      async () => {
        setConfirmingVoucherId(voucher.id);
        setError("");
        setNotice("");

        try {
          await request(`/api/rewards/admin/${voucher.id}/confirm`, {
            method: "POST",
          });

          setNotice(
            `Voucher ${voucher.voucher_code} (${voucher.reward_name}) confirmed for ${studentName}.`
          );

          await loadData(false);
        } finally {
          setConfirmingVoucherId(null);
        }
      }
    );
  };

  // ==========================================
  // NAVIGATION
  // ==========================================

  const pendingTotalCount = pendingOrders.length + pendingVouchers.length;

  const nav: {
    id: Section;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    {
      id: "home",
      label: "Dashboard Content",
      icon: LayoutDashboard,
    },
    {
      id: "menu",
      label: "Menu Management",
      icon: Utensils,
    },
    {
      id: "rewards",
      label: "Rewards Management",
      icon: Gift,
    },
    {
      id: "announcements",
      label: "Announcements",
      icon: Megaphone,
    },
    {
      id: "checkouts",
      label: "Pending Checkouts",
      icon: ClipboardCheck,
    },
  ];

  const pageTitle =
    nav.find((item) => item.id === section)?.label ||
    "Admin Dashboard";

  // ==========================================
  // GROUPED DATA
  // ==========================================

  const groupedMenu = groupByCategory(menuItems);
  const groupedRewards = groupByCategory(rewards);

  const menuCategoryNames = sortCategories(
    Object.keys(groupedMenu),
    MENU_CATEGORIES
  );

  const rewardCategoryNames = sortCategories(
    Object.keys(groupedRewards),
    REWARD_CATEGORIES
  );

  // ==========================================
  // UI
  // ==========================================

  return (
    <main className="min-h-screen bg-[#F0E8DC] p-4 font-['Poppins',sans-serif] text-[#2D2A26] sm:p-6">
      <div className="mx-auto max-w-7xl">

        {/* HEADER */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F9F5EF] p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F6CC5E]">
              <ShieldCheck size={26} />
            </div>

            <div>
              <h1 className="text-xl font-bold">KainTap Admin</h1>
              <p className="text-xs opacity-60">{adminEmail}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="flex items-center gap-2 rounded-xl bg-[#2D2A26] px-4 py-3 text-sm font-semibold text-white hover:bg-[#C73E1D]"
          >
            <LogOut size={17} />
            Logout
          </button>
        </header>

        <div className="grid gap-5 lg:grid-cols-[245px_minmax(0,1fr)]">

          {/* SIDEBAR */}
          <aside className="h-fit rounded-2xl bg-[#F9F5EF] p-4">
            <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider opacity-50">
              Management
            </p>

            <nav className="space-y-2">
              {nav.map(({ id, label, icon: Icon }) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => openSection(id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    section === id
                      ? "bg-[#C73E1D] text-white"
                      : "hover:bg-[#EFE3CC]"
                  }`}
                >
                  <Icon size={19} />
                  {label}

                  {id === "checkouts" && pendingTotalCount > 0 && (
                    <span className="ml-auto rounded-full bg-[#F6CC5E] px-2 py-1 text-xs font-bold text-[#2D2A26]">
                      {pendingTotalCount}
                    </span>
                  )}
                </button>
              ))}
            </nav>
          </aside>

          {/* MAIN CONTENT */}
          <section className="min-w-0 rounded-2xl bg-[#F9F5EF] p-4 sm:p-6">

            {/* PAGE HEADER */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                {section !== "home" && (
                  <button
                    type="button"
                    onClick={() => openSection("home")}
                    className="mb-2 flex items-center gap-1 text-xs font-semibold text-[#C73E1D]"
                  >
                    <ArrowLeft size={14} />
                    Back to dashboard
                  </button>
                )}

                <h2 className="text-2xl font-bold">{pageTitle}</h2>

                <p className="mt-1 text-sm opacity-60">
                  Manage the content displayed in KainTap.
                </p>
              </div>

              <button
                type="button"
                onClick={() => void loadData()}
                disabled={loading}
                className="flex items-center gap-2 rounded-lg bg-[#EFE3CC] px-3 py-2 text-xs font-semibold hover:bg-[#DCC9A4] disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>

            {/* ERROR */}
            {error && (
              <div
                role="alert"
                className="mb-4 flex items-start justify-between gap-3 rounded-xl bg-red-50 p-3 text-sm text-red-700"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => setError("")}
                  aria-label="Dismiss error"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {/* SUCCESS */}
            {notice && (
              <div
                role="status"
                className="mb-4 flex items-start justify-between gap-3 rounded-xl bg-green-50 p-3 text-sm text-green-800"
              >
                <span>{notice}</span>
                <button
                  type="button"
                  onClick={() => setNotice("")}
                  aria-label="Dismiss notice"
                >
                  <X size={17} />
                </button>
              </div>
            )}

            {/* LOADING */}
            {loading && (
              <div className="flex justify-center py-8">
                <Loader2 className="animate-spin" />
              </div>
            )}

            {/* ================================== */}
            {/* HOME */}
            {/* ================================== */}

            {section === "home" && (
              <>
                <form
                  onSubmit={saveDashboardContent}
                  className="mb-5 space-y-3 rounded-2xl bg-[#F0E8DC] p-4"
                >
                  <h3 className="font-bold">
                    Edit Student Home Page
                  </h3>

                  <input
                    value={dashboardContent.welcome_title}
                    onChange={(e) =>
                      setDashboardContent({
                        ...dashboardContent,
                        welcome_title: e.target.value,
                      })
                    }
                    placeholder="Welcome heading"
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <textarea
                    value={dashboardContent.welcome_message}
                    onChange={(e) =>
                      setDashboardContent({
                        ...dashboardContent,
                        welcome_message: e.target.value,
                      })
                    }
                    placeholder="Welcome description"
                    rows={3}
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <input
                    value={dashboardContent.promo_title}
                    onChange={(e) =>
                      setDashboardContent({
                        ...dashboardContent,
                        promo_title: e.target.value,
                      })
                    }
                    placeholder="Promotion heading"
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <textarea
                    value={dashboardContent.promo_message}
                    onChange={(e) =>
                      setDashboardContent({
                        ...dashboardContent,
                        promo_message: e.target.value,
                      })
                    }
                    placeholder="Promotion description"
                    rows={3}
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {saving ? "Saving..." : "Save Home Page Content"}
                  </button>
                </form>

                {!loading && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      {
                        label: "Menu Items",
                        count: menuItems.length,
                        icon: Utensils,
                        target: "menu" as Section,
                      },
                      {
                        label: "Rewards",
                        count: rewards.length,
                        icon: Gift,
                        target: "rewards" as Section,
                      },
                      {
                        label: "Announcements",
                        count: announcements.length,
                        icon: Megaphone,
                        target: "announcements" as Section,
                      },
                      {
                        label: "Pending Checkouts",
                        count: pendingTotalCount,
                        icon: ClipboardCheck,
                        target: "checkouts" as Section,
                      },
                    ].map(({ label, count, icon: Icon, target }) => (
                      <button
                        type="button"
                        key={target}
                        onClick={() => openSection(target)}
                        className="rounded-2xl bg-[#F0E8DC] p-5 text-left transition hover:-translate-y-1 hover:shadow-md"
                      >
                        <Icon size={25} className="text-[#C73E1D]" />
                        <p className="mt-4 text-sm opacity-60">{label}</p>
                        <p className="mt-1 text-3xl font-bold">{count}</p>
                        <p className="mt-3 text-xs font-semibold text-[#C73E1D]">
                          Manage items →
                        </p>
                      </button>
                    ))}

                    <div className="rounded-2xl bg-[#D3E5CC] p-5">
                      <ShieldCheck size={25} />
                      <p className="mt-4 text-sm font-semibold">
                        Administrator access
                      </p>
                      <p className="mt-1 text-xs opacity-70">
                        Management requests are protected by backend
                        administrator authentication.
                      </p>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ================================== */}
            {/* PENDING CHECKOUTS */}
            {/* ================================== */}

            {!loading && section === "checkouts" && (
              <div className="space-y-5">
                <div className="rounded-2xl bg-[#F0E8DC] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold">
                        Student Checkout Requests
                      </h3>
                      <p className="mt-1 text-xs opacity-60">
                        Review student orders and confirm payment at the cashier.
                      </p>
                    </div>

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white">
                      <Clock className="text-[#C73E1D]" />
                    </div>
                  </div>

                  <p className="mt-4 text-2xl font-bold">
                    {pendingOrders.length}
                  </p>
                  <p className="text-xs opacity-60">
                    Pending checkout{pendingOrders.length === 1 ? "" : "s"}
                  </p>
                </div>

                {pendingOrders.length === 0 ? (
                  <div className="rounded-2xl bg-white px-4 py-12 text-center">
                    <CheckCircle2
                      size={42}
                      className="mx-auto text-green-600"
                    />
                    <h3 className="mt-3 font-bold">
                      No Pending Checkouts
                    </h3>
                    <p className="mt-1 text-sm opacity-60">
                      New student checkout requests will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingOrders.map((order) => {
                      const studentName =
                        order.students?.full_name || "Student";

                      const studentId =
                        order.students?.student_id || "Unavailable";

                      const estimatedPoints = Math.floor(
                        Number(order.total_amount) / 10
                      );

                      const isConfirming =
                        confirmingOrderId === order.id;

                      return (
                        <article
                          key={order.id}
                          className="rounded-2xl border border-[#E8DDCC] bg-white p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h4 className="font-bold">{studentName}</h4>
                              <p className="mt-1 text-xs opacity-60">
                                Student ID: {studentId}
                              </p>
                              <p className="mt-1 break-all text-xs opacity-50">
                                Order ID: {order.id}
                              </p>
                              <p className="mt-1 text-xs opacity-50">
                                {new Date(order.created_at).toLocaleString()}
                              </p>
                            </div>

                            <div className="text-left sm:text-right">
                              <p className="text-xs opacity-60">Order Total</p>
                              <p className="text-xl font-bold text-[#C73E1D]">
                                ₱{Number(order.total_amount).toFixed(2)}
                              </p>
                              <span className="mt-2 inline-flex rounded-full bg-[#FFF0C2] px-3 py-1 text-xs font-semibold text-[#8A6100]">
                                Pending Payment
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[#E8DDCC] pt-4">
                            <h5 className="mb-3 text-sm font-bold">
                              Ordered Items
                            </h5>

                            {order.order_items?.length ? (
                              <div className="space-y-3">
                                {order.order_items.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 text-sm"
                                  >
                                    <div>
                                      <p className="font-medium">
                                        {item.quantity} × {item.item_name}
                                      </p>
                                      <p className="text-xs opacity-50">
                                        ₱{Number(item.unit_price).toFixed(2)} each
                                      </p>
                                    </div>
                                    <p className="font-semibold">
                                      ₱{Number(item.line_total).toFixed(2)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-sm opacity-50">
                                No order items found.
                              </p>
                            )}
                          </div>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#D3E5CC] p-3">
                            <div>
                              <p className="text-xs opacity-60">
                                Reward points after confirmation
                              </p>
                              <p className="text-lg font-bold">
                                +{estimatedPoints} points
                              </p>
                            </div>
                            <p className="text-xs opacity-60">
                              1 point per ₱10
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={Boolean(confirmingOrderId)}
                            onClick={() => confirmCheckout(order)}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A83218] disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isConfirming ? (
                              <>
                                <Loader2 size={18} className="animate-spin" />
                                Confirming Checkout...
                              </>
                            ) : (
                              <>
                                <CheckCircle2 size={18} />
                                Confirm Payment & Award Points
                              </>
                            )}
                          </button>
                        </article>
                      );
                    })}
                  </div>
                )}

                {/* PENDING REWARD VOUCHERS */}
                <div className="space-y-4 pt-4">
                  <div className="rounded-2xl bg-[#F0E8DC] p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold">
                          Pending Reward Vouchers
                        </h3>
                        <p className="mt-1 text-xs opacity-60">
                          Verify student voucher codes and confirm reward claims at the cashier.
                        </p>
                      </div>

                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white">
                        <Gift className="text-[#C73E1D]" />
                      </div>
                    </div>

                    <p className="mt-4 text-2xl font-bold">
                      {pendingVouchers.length}
                    </p>
                    <p className="text-xs opacity-60">
                      Pending voucher{pendingVouchers.length === 1 ? "" : "s"}
                    </p>
                  </div>

                  {pendingVouchers.length === 0 ? (
                    <div className="rounded-2xl bg-white px-4 py-10 text-center">
                      <Gift
                        size={38}
                        className="mx-auto text-[#C73E1D] opacity-60"
                      />
                      <h3 className="mt-3 font-bold">
                        No Pending Reward Vouchers
                      </h3>
                      <p className="mt-1 text-sm opacity-60">
                        Redeemed student reward vouchers will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pendingVouchers.map((voucher) => {
                        const studentName =
                          voucher.students?.full_name || "Student";
                        const studentId =
                          voucher.students?.student_id || "Unavailable";
                        const isConfirming =
                          confirmingVoucherId === voucher.id;

                        return (
                          <article
                            key={voucher.id}
                            className="rounded-2xl border border-[#E8DDCC] bg-white p-4 sm:p-5"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <span className="inline-block rounded-lg bg-[#FFF0C2] px-3 py-1 font-mono text-xs font-bold text-[#8A6100]">
                                  {voucher.voucher_code}
                                </span>
                                <h4 className="mt-2 font-bold">
                                  {voucher.reward_name}
                                </h4>
                                <p className="mt-1 text-xs opacity-60">
                                  Student: {studentName} (ID: {studentId})
                                </p>
                                <p className="mt-1 text-xs opacity-50">
                                  {new Date(voucher.created_at).toLocaleString()}
                                </p>
                              </div>

                              <div className="text-left sm:text-right">
                                <p className="text-xs opacity-60">Points Redeemed</p>
                                <p className="text-xl font-bold text-[#C73E1D]">
                                  {voucher.points_spent} pts
                                </p>
                                <span className="mt-2 inline-flex rounded-full bg-[#FFF0C2] px-3 py-1 text-xs font-semibold text-[#8A6100]">
                                  Pending Claim
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={Boolean(confirmingVoucherId)}
                              onClick={() => confirmRewardVoucher(voucher)}
                              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#A83218] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isConfirming ? (
                                <>
                                  <Loader2 size={18} className="animate-spin" />
                                  Confirming Claim...
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 size={18} />
                                  Confirm Reward Claim
                                </>
                              )}
                            </button>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ================================== */}
            {/* MENU MANAGEMENT */}
            {/* ================================== */}

            


{!loading && section === "menu" && (
  <div className="space-y-5">

    {/* MENU MANAGEMENT HEADER */}
    <div className="rounded-2xl border border-[#E8DDCC] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Menu Management</h2>
          <p className="mt-1 text-sm text-gray-500">
            Add new food items or manage your existing cafeteria menu.
          </p>
        </div>

        <div className="rounded-xl bg-[#F9F5EF] px-4 py-2 text-center">
          <p className="text-xl font-bold text-[#C73E1D]">
            {menuItems.length}
          </p>
          <p className="text-xs text-gray-500">Total Menu Items</p>
        </div>
      </div>
    </div>

    {/* MENU ACTION BUTTONS */}
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

      {/* ADD MENU BUTTON */}
      <button
        type="button"
        onClick={() => {
          setMenuModal("add");
        }}
        className="group flex items-center gap-4 rounded-2xl border border-[#E8DDCC] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C73E1D] hover:shadow-md"
      >
        <div className="rounded-2xl bg-[#F9E5DD] p-4 transition group-hover:bg-[#F5D7CC]">
          <PlusCircle size={30} className="text-[#C73E1D]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[#2D2A26]">
            Add Menu Item
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Create a new food or drink item.
          </p>
        </div>

        <ChevronRight size={20} className="text-gray-400" />
      </button>

      {/* EXISTING MENU BUTTON */}
      <button
        type="button"
        onClick={() => setMenuModal("existing")}
        className="group flex items-center gap-4 rounded-2xl border border-[#E8DDCC] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C73E1D] hover:shadow-md"
      >
        <div className="rounded-2xl bg-[#EFE3CC] p-4 transition group-hover:bg-[#E5D5B9]">
          <FolderOpen size={30} className="text-[#C73E1D]" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[#2D2A26]">
            Existing Menu
          </h3>
          <p className="mt-1 text-xs text-gray-500">
            Browse, edit, and manage menu items.
          </p>
        </div>

        <ChevronRight size={20} className="text-gray-400" />
      </button>
    </div>

    {/* ====================================== */}
    {/* ADD / EDIT MENU MODAL */}
    {/* ====================================== */}

    {menuModal === "add" && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget && !saving) {
            setMenuModal(null);
          }
        }}
      >
        <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

          {/* MODAL HEADER */}
          <div className="flex items-center justify-between border-b border-[#E8DDCC] bg-[#F9F5EF] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#F9E5DD] p-2">
                <Utensils size={22} className="text-[#C73E1D]" />
              </div>

              <div>
                <h3 className="font-bold text-lg">
                  {editingId ? "Edit Menu Item" : "Add Menu Item"}
                </h3>
                <p className="text-xs text-gray-500">
                  Enter your menu item information.
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={saving}
              onClick={() => {
                setMenuModal(null);
                resetForms();
              }}
              className="rounded-lg p-2 hover:bg-[#EFE3CC] disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>

          {/* FORM CONTENT */}
          <div className="overflow-y-auto p-5">
  <form
  onSubmit={async (e) => {
    await saveMenuItem(e);
  }}
  className="space-y-4"
>
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Food Name
                </label>
                <input
                  required
                  value={menuForm.name}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, name: e.target.value })
                  }
                  placeholder="Enter food name"
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Price (₱)
                </label>
                <input
                  required
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={menuForm.price}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, price: e.target.value })
                  }
                  placeholder="0.00"
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Category
                </label>
                <select
                  required
                  value={menuForm.category}
                  onChange={(e) =>
                    setMenuForm({ ...menuForm, category: e.target.value })
                  }
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]"
                >
                  {!MENU_CATEGORIES.includes(menuForm.category) && (
                    <option value={menuForm.category}>
                      {menuForm.category}
                    </option>
                  )}

                  {MENU_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* IMAGE UPLOAD */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Food Photo
                </label>

                <div className="rounded-xl border border-dashed border-[#D8C7AE] bg-[#F9F5EF] p-4">
                  <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-[#C73E1D]">
                    <ImagePlus size={19} />
                    Upload Food Photo

                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;

                        if (file) {
                          if (file.size > 5 * 1024 * 1024) {
                            alert("Image must not exceed 5 MB.");
                            e.target.value = "";
                            return;
                          }

                          if (menuImagePreview.startsWith("blob:")) {
                            URL.revokeObjectURL(menuImagePreview);
                          }

                          setMenuImageFile(file);
                          setMenuImagePreview(URL.createObjectURL(file));
                        }
                      }}
                    />
                  </label>

                  <p className="mt-2 text-center text-xs text-gray-400">
                    JPG, PNG, or WebP · Maximum 5 MB
                  </p>
                </div>
              </div>

              {menuImagePreview && (
                <div className="flex items-center gap-3 rounded-xl bg-[#F9F5EF] p-3">
                  <img
                    src={menuImagePreview}
                    alt="Menu item preview"
                    className="h-20 w-20 rounded-lg object-cover"
                  />

                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold">Photo Preview</p>
                    <p className="mt-1 break-all text-gray-500">
                      {menuImageFile?.name || "Current menu photo"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (menuImagePreview.startsWith("blob:")) {
                        URL.revokeObjectURL(menuImagePreview);
                      }

                      setMenuImageFile(null);
                      setMenuImagePreview("");
                      setMenuForm({ ...menuForm, image_url: "" });
                    }}
                    className="rounded-lg bg-red-50 p-2 text-red-700"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* DESCRIPTION */}
              <div>
                <label className="mb-1.5 block text-sm font-semibold">
                  Description
                </label>

                <textarea
                  value={menuForm.description}
                  onChange={(e) =>
                    setMenuForm({
                      ...menuForm,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe your food or drink..."
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]"
                />
              </div>

              {/* OPTIONS */}
              <div className="space-y-3 rounded-xl bg-[#F9F5EF] p-4">
                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={menuForm.is_available}
                    onChange={(e) =>
                      setMenuForm({
                        ...menuForm,
                        is_available: e.target.checked,
                      })
                    }
                    className="accent-[#C73E1D]"
                  />
                  Available to students
                </label>

                <label className="flex items-center gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={menuForm.is_popular_today}
                    onChange={(e) =>
                      setMenuForm({
                        ...menuForm,
                        is_popular_today: e.target.checked,
                      })
                    }
                    className="accent-[#C73E1D]"
                  />
                  <Star size={17} className="text-[#C73E1D]" />
                  Show in Popular Today
                </label>
              </div>

              {/* BUTTONS */}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-bold text-white hover:bg-[#A83217] disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {editingId ? "Save Changes" : "Add Menu Item"}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => {
                    setMenuModal(null);
                    resetForms();
                  }}
                  className="rounded-xl bg-[#EFE3CC] px-4 py-3 text-sm font-semibold disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )}

    {/* ====================================== */}
    {/* EXISTING MENU MODAL */}
    {/* ====================================== */}

    {menuModal === "existing" && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) {
            setMenuModal(null);
          }
        }}
      >
        <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

          {/* HEADER */}
          <div className="flex items-center justify-between border-b border-[#E8DDCC] bg-[#F9F5EF] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#EFE3CC] p-2">
                <FolderOpen size={22} className="text-[#C73E1D]" />
              </div>

              <div>
                <h3 className="text-lg font-bold">Existing Menu Items</h3>
                <p className="text-xs text-gray-500">
                  Browse and manage your cafeteria menu.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setMenuModal(null)}
              className="rounded-lg p-2 hover:bg-[#EFE3CC]"
            >
              <X size={20} />
            </button>
          </div>

          {/* MENU CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)]">

              {/* CATEGORY FOLDERS */}
              <aside className="border-b border-[#E8DDCC] bg-[#F9F5EF] p-3 sm:border-b-0 sm:border-r">
                <h4 className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  Menu Categories
                </h4>

                <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible">

                  <button
                    type="button"
                    onClick={() => setSelectedMenuCategory("All Items")}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl p-3 text-xs font-semibold ${
                      selectedMenuCategory === "All Items"
                        ? "bg-[#C73E1D] text-white"
                        : "bg-white hover:bg-[#EFE3CC]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <FolderOpen size={17} />
                      All Items
                    </span>
                    {menuItems.length}
                  </button>

                  {menuCategoryNames.map((category) => {
                    const count = groupedMenu[category]?.length || 0;
                    const active = selectedMenuCategory === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedMenuCategory(category)}
                        className={`flex shrink-0 items-center justify-between gap-2 rounded-xl p-3 text-xs font-semibold ${
                          active
                            ? "bg-[#C73E1D] text-white"
                            : "bg-white text-[#2D2A26] hover:bg-[#EFE3CC]"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {active ? (
                            <FolderOpen size={17} />
                          ) : (
                            <Folder size={17} className="text-[#C73E1D]" />
                          )}
                          <span className="max-w-[110px] truncate">
                            {category}
                          </span>
                        </span>
                        {count}
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* MENU ITEMS */}
              <div className="min-w-0 p-4">

                <div className="mb-4 flex items-center justify-between rounded-xl bg-[#EFE3CC] p-3">
                  <div className="flex items-center gap-2">
                    <FolderOpen size={19} className="text-[#C73E1D]" />
                    <div>
                      <h4 className="text-sm font-bold">
                        {selectedMenuCategory}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {selectedMenuCategory === "All Items"
                          ? `${menuItems.length} menu items`
                          : `${groupedMenu[selectedMenuCategory]?.length || 0} menu items`}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      resetForms();
                      setMenuModal("add");
                    }}
                    className="flex items-center gap-1 rounded-lg bg-[#C73E1D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#A83217]"
                  >
                    <Plus size={15} />
                    Add New
                  </button>
                </div>

                <div className="space-y-3">
                  {menuItems
                    .filter(
                      (item) =>
                        selectedMenuCategory === "All Items" ||
                        item.category === selectedMenuCategory
                    )
                    .map((item) => (
                      <article
                        key={item.id}
                        className="rounded-xl border border-[#E8DDCC] p-3 transition hover:shadow-sm"
                      >
                        <div className="flex items-center gap-3">
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-16 w-16 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFE3CC]">
                              <ImagePlus size={22} className="text-[#C73E1D]" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <h4 className="truncate text-sm font-bold">
                              {item.name}
                            </h4>
                            <p className="text-sm font-bold text-[#C73E1D]">
                              ₱{Number(item.price).toFixed(2)}
                            </p>
                            <div className="mt-1 flex flex-wrap gap-2">
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                item.is_available
                                  ? "bg-green-50 text-green-700"
                                  : "bg-red-50 text-red-700"
                              }`}>
                                {item.is_available ? "Available" : "Unavailable"}
                              </span>

                              {item.is_popular_today && (
                                <span className="rounded-full bg-[#FFF0C2] px-2 py-0.5 text-[10px] font-semibold text-[#9A6500]">
                                  ★ Popular Today
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex justify-end gap-2 border-t border-[#F0E8DC] pt-3">
                          <button
                            type="button"
                            title="Toggle availability"
                            onClick={() => void toggleMenuAvailability(item)}
                            className="rounded-lg bg-[#F0E8DC] p-2"
                          >
                            {item.is_available ? (
                              <Eye size={16} />
                            ) : (
                              <EyeOff size={16} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Toggle Popular Today"
                            onClick={() => void togglePopularToday(item)}
                            className="rounded-lg bg-[#FFF0C2] p-2 text-[#9A6500]"
                          >
                            <Star
                              size={16}
                              fill={item.is_popular_today ? "currentColor" : "none"}
                            />
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => {
                              editMenuItem(item);
                              setSelectedMenuCategory(item.category);
                              setMenuModal("add");
                            }}
                            className="rounded-lg bg-[#F0E8DC] p-2"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            onClick={() => deleteMenuItem(item)}
                            className="rounded-lg bg-red-50 p-2 text-red-700"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </article>
                    ))}

                  {menuItems.filter(
                    (item) =>
                      selectedMenuCategory === "All Items" ||
                      item.category === selectedMenuCategory
                  ).length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#E8DDCC] py-12 text-center">
                      <FolderOpen
                        size={35}
                        className="mx-auto mb-3 text-[#C73E1D]"
                      />
                      <p className="text-sm font-bold">
                        No menu items found
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        This category is currently empty.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    )}

  </div>
)}


            {/* ================================== */}
            {/* REWARDS MANAGEMENT */}
            {/* ================================== */}

            {!loading && section === "rewards" && (
  <div className="space-y-5">
    <div className="rounded-2xl border border-[#E8DDCC] bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Rewards Management</h2>
          <p className="mt-1 text-sm text-gray-500">Add new rewards or manage the rewards available to students.</p>
        </div>
        <div className="rounded-xl bg-[#F9F5EF] px-4 py-2 text-center">
          <p className="text-xl font-bold text-[#C73E1D]">{rewards.length}</p>
          <p className="text-xs text-gray-500">Total Rewards</p>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <button type="button" onClick={() => { resetForms(); setRewardModal("add"); }}
        className="group flex items-center gap-4 rounded-2xl border border-[#E8DDCC] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C73E1D] hover:shadow-md">
        <div className="rounded-2xl bg-[#F9E5DD] p-4 transition group-hover:bg-[#F5D7CC]">
          <PlusCircle size={30} className="text-[#C73E1D]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[#2D2A26]">Add Reward</h3>
          <p className="mt-1 text-xs text-gray-500">Create a new reward for students to redeem.</p>
        </div>
        <ChevronRight size={20} className="text-gray-400" />
      </button>

      <button type="button" onClick={() => setRewardModal("existing")}
        className="group flex items-center gap-4 rounded-2xl border border-[#E8DDCC] bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-[#C73E1D] hover:shadow-md">
        <div className="rounded-2xl bg-[#EFE3CC] p-4 transition group-hover:bg-[#E5D5B9]">
          <FolderOpen size={30} className="text-[#C73E1D]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-bold text-[#2D2A26]">Existing Rewards</h3>
          <p className="mt-1 text-xs text-gray-500">Browse, edit, and manage existing rewards.</p>
        </div>
        <ChevronRight size={20} className="text-gray-400" />
      </button>
    </div>

    {/* ADD / EDIT REWARD MODAL */}
    {rewardModal === "add" && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
        onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) { setRewardModal(null); resetForms(); } }}>
        <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E8DDCC] bg-[#F9F5EF] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#F9E5DD] p-2"><Gift size={22} className="text-[#C73E1D]" /></div>
              <div>
                <h3 className="text-lg font-bold">{editingId ? "Edit Reward" : "Add Reward"}</h3>
                <p className="text-xs text-gray-500">Enter your reward information.</p>
              </div>
            </div>
            <button type="button" disabled={saving} onClick={() => { setRewardModal(null); resetForms(); }}
              className="rounded-lg p-2 hover:bg-[#EFE3CC] disabled:opacity-50" aria-label="Close reward form">
              <X size={20} />
            </button>
          </div>

          <div className="overflow-y-auto p-5">
            <form onSubmit={saveReward} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-semibold">Reward Name</label>
                <input required value={rewardForm.name}
                  onChange={(e) => setRewardForm({ ...rewardForm, name: e.target.value })}
                  placeholder="Enter reward name"
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Points Required</label>
                <input required type="number" min="1" step="1" value={rewardForm.points_cost}
                  onChange={(e) => setRewardForm({ ...rewardForm, points_cost: e.target.value })}
                  placeholder="Enter points required"
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Category</label>
                <select required value={rewardForm.category}
                  onChange={(e) => setRewardForm({ ...rewardForm, category: e.target.value })}
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]">
                  {!REWARD_CATEGORIES.includes(rewardForm.category) && <option value={rewardForm.category}>{rewardForm.category}</option>}
                  {REWARD_CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Icon Name</label>
                <input value={rewardForm.icon}
                  onChange={(e) => setRewardForm({ ...rewardForm, icon: e.target.value })}
                  placeholder="Icon name (e.g. gift)"
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]" />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Reward Photo</label>
                <div className="rounded-xl border border-dashed border-[#D8C7AE] bg-[#F9F5EF] p-4">
                  <label className="flex cursor-pointer items-center justify-center gap-2 text-sm font-semibold text-[#C73E1D]">
                    <ImagePlus size={19} /> Upload Reward Photo
                    <input type="file" accept="image/*" className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (!file) return;
                        if (!file.type.startsWith("image/")) { setError("Please choose a valid image file."); e.target.value = ""; return; }
                        if (file.size > 5 * 1024 * 1024) { setError("Image size must be 5 MB or less."); e.target.value = ""; return; }
                        setError("");
                        if (rewardImagePreview.startsWith("blob:")) URL.revokeObjectURL(rewardImagePreview);
                        setRewardImageFile(file);
                        setRewardImagePreview(URL.createObjectURL(file));
                      }} />
                  </label>
                  <p className="mt-2 text-center text-xs text-gray-400">JPG, PNG, or WebP · Maximum 5 MB</p>
                </div>
              </div>

              {rewardImagePreview && (
                <div className="flex items-center gap-3 rounded-xl bg-[#F9F5EF] p-3">
                  <img src={rewardImagePreview} alt="Reward photo preview" className="h-20 w-20 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="font-semibold">Photo Preview</p>
                    <p className="mt-1 break-all text-gray-500">{rewardImageFile?.name || "Current reward photo"}</p>
                  </div>
                  <button type="button" onClick={() => {
                    if (rewardImagePreview.startsWith("blob:")) URL.revokeObjectURL(rewardImagePreview);
                    setRewardImageFile(null); setRewardImagePreview(""); setRewardForm({ ...rewardForm, image_url: "" });
                  }} className="rounded-lg bg-red-50 p-2 text-red-700" aria-label="Remove reward photo"><X size={16} /></button>
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold">Description</label>
                <textarea value={rewardForm.description}
                  onChange={(e) => setRewardForm({ ...rewardForm, description: e.target.value })}
                  placeholder="Enter reward description" rows={3}
                  className="w-full rounded-xl border border-[#E8DDCC] bg-[#F9F5EF] p-3 text-sm outline-none focus:border-[#C73E1D]" />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={rewardForm.is_available}
                  onChange={(e) => setRewardForm({ ...rewardForm, is_available: e.target.checked })}
                  className="h-4 w-4 accent-[#C73E1D]" />
                Available to students
              </label>

              <div className="flex flex-wrap gap-2 border-t border-[#F0E8DC] pt-4">
                <button type="submit" disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white hover:bg-[#A83218] disabled:cursor-not-allowed disabled:opacity-50">
                  {saving ? <Loader2 size={17} className="animate-spin" /> : <Save size={17} />}
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add Reward"}
                </button>
                <button type="button" disabled={saving} onClick={() => { setRewardModal(null); resetForms(); }}
                  className="rounded-xl bg-[#EFE3CC] px-5 py-3 text-sm font-semibold disabled:opacity-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    )}

    {/* EXISTING REWARDS MODAL */}
    {rewardModal === "existing" && (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
        onMouseDown={(e) => { if (e.target === e.currentTarget) setRewardModal(null); }}>
        <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#E8DDCC] bg-[#F9F5EF] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#EFE3CC] p-2"><FolderOpen size={22} className="text-[#C73E1D]" /></div>
              <div>
                <h3 className="text-lg font-bold">Existing Rewards</h3>
                <p className="text-xs text-gray-500">Browse and manage your student rewards.</p>
              </div>
            </div>
            <button type="button" onClick={() => setRewardModal(null)} className="rounded-lg p-2 hover:bg-[#EFE3CC]" aria-label="Close existing rewards"><X size={20} /></button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-[190px_minmax(0,1fr)]">
              <aside className="border-b border-[#E8DDCC] bg-[#F9F5EF] p-3 sm:border-b-0 sm:border-r">
                <h4 className="mb-3 px-2 text-xs font-bold uppercase tracking-wider text-gray-400">Reward Categories</h4>
                <div className="flex gap-2 overflow-x-auto pb-1 sm:flex-col sm:overflow-visible">
                  <button type="button" onClick={() => setSelectedRewardCategory("All Items")}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl p-3 text-xs font-semibold ${selectedRewardCategory === "All Items" ? "bg-[#C73E1D] text-white" : "bg-white hover:bg-[#EFE3CC]"}`}>
                    <span className="flex items-center gap-2"><FolderOpen size={17} />All Items</span>{rewards.length}
                  </button>
                  {rewardCategoryNames.map((category) => {
                    const count = groupedRewards[category]?.length || 0;
                    const active = selectedRewardCategory === category;
                    return (
                      <button key={category} type="button" onClick={() => setSelectedRewardCategory(category)}
                        className={`flex shrink-0 items-center justify-between gap-2 rounded-xl p-3 text-xs font-semibold ${active ? "bg-[#C73E1D] text-white" : "bg-white text-[#2D2A26] hover:bg-[#EFE3CC]"}`}>
                        <span className="flex items-center gap-2">
                          {active ? <FolderOpen size={17} /> : <Folder size={17} className="text-[#C73E1D]" />}
                          <span className="max-w-[110px] truncate">{category}</span>
                        </span>{count}
                      </button>
                    );
                  })}
                </div>
              </aside>

              <div className="min-w-0 p-4">
                <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-[#EFE3CC] p-3">
                  <div className="flex items-center gap-2">
                    <FolderOpen size={19} className="text-[#C73E1D]" />
                    <div>
                      <h4 className="text-sm font-bold">{selectedRewardCategory}</h4>
                      <p className="text-xs text-gray-500">
                        {selectedRewardCategory === "All Items" ? `${rewards.length} rewards` : `${groupedRewards[selectedRewardCategory]?.length || 0} rewards`}
                      </p>
                    </div>
                  </div>
                  <button type="button" onClick={() => { resetForms(); setRewardModal("add"); }}
                    className="flex items-center gap-1 rounded-lg bg-[#C73E1D] px-3 py-2 text-xs font-semibold text-white hover:bg-[#A83217]"><Plus size={15} />Add New</button>
                </div>

                <div className="space-y-3">
                  {rewards.filter((reward) => selectedRewardCategory === "All Items" || reward.category === selectedRewardCategory).map((reward) => (
                    <article key={reward.id} className="rounded-xl border border-[#E8DDCC] p-3 transition hover:shadow-sm">
                      <div className="flex items-center gap-3">
                        {reward.image_url ? <img src={reward.image_url} alt={reward.name} className="h-16 w-16 shrink-0 rounded-xl object-cover" /> :
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#EFE3CC]"><Gift size={22} className="text-[#C73E1D]" /></div>}
                        <div className="min-w-0 flex-1">
                          <h4 className="truncate text-sm font-bold">{reward.name}</h4>
                          <p className="text-sm font-bold text-[#C73E1D]">{Number(reward.points_cost).toLocaleString()} points</p>
                          {reward.description && <p className="mt-1 line-clamp-2 text-xs text-gray-500">{reward.description}</p>}
                          <span className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${reward.is_available ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                            {reward.is_available ? "Available" : "Unavailable"}
                          </span>
                        </div>
                      </div>
                      <div className="mt-3 flex justify-end gap-2 border-t border-[#F0E8DC] pt-3">
                        <button type="button" title="Toggle availability" onClick={() => void toggleRewardAvailability(reward)} className="rounded-lg bg-[#F0E8DC] p-2">
                          {reward.is_available ? <Eye size={16} /> : <EyeOff size={16} />}
                        </button>
                        <button type="button" title="Edit" onClick={() => { setRewardModal(null); editReward(reward); }} className="rounded-lg bg-[#EFE3CC] p-2"><Pencil size={16} /></button>
                        <button type="button" title="Delete" onClick={() => deleteReward(reward)} className="rounded-lg bg-red-50 p-2 text-red-700"><Trash2 size={16} /></button>
                      </div>
                    </article>
                  ))}
                  {rewards.filter((reward) => selectedRewardCategory === "All Items" || reward.category === selectedRewardCategory).length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#E8DDCC] py-12 text-center">
                      <FolderOpen size={35} className="mx-auto mb-3 text-[#C73E1D]" />
                      <p className="text-sm font-bold">No rewards found</p>
                      <p className="mt-1 text-xs text-gray-500">This category is currently empty.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )}
  </div>
)}

            {/* ================================== */}
            {/* ANNOUNCEMENTS */}
            {/* ================================== */}

            {!loading && section === "announcements" && (
              <div className="space-y-5">
                <form
                  onSubmit={saveAnnouncement}
                  className="space-y-3 rounded-2xl bg-[#F0E8DC] p-4"
                >
                  <h3 className="font-bold">
                    {editingId ? "Edit Announcement" : "Create Announcement"}
                  </h3>

                  <input
                    required
                    value={announcementForm.title}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        title: e.target.value,
                      })
                    }
                    placeholder="Announcement title"
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <textarea
                    required
                    rows={4}
                    value={announcementForm.message}
                    onChange={(e) =>
                      setAnnouncementForm({
                        ...announcementForm,
                        message: e.target.value,
                      })
                    }
                    placeholder="Write your announcement..."
                    className="w-full rounded-xl bg-white p-3 text-sm outline-none"
                  />

                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={announcementForm.is_published}
                      onChange={(e) =>
                        setAnnouncementForm({
                          ...announcementForm,
                          is_published: e.target.checked,
                        })
                      }
                    />
                    Publish announcement
                  </label>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="flex items-center gap-2 rounded-xl bg-[#C73E1D] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                    >
                      {saving ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      {editingId ? "Save Changes" : "Publish"}
                    </button>

                    {editingId && (
                      <button
                        type="button"
                        onClick={resetForms}
                        className="rounded-xl bg-white px-4 py-3 text-sm font-semibold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>

                <div className="space-y-3">
                  {announcements.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-xl bg-white p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold">{item.title}</h4>
                          <p className="mt-2 whitespace-pre-wrap text-sm opacity-70">
                            {item.message}
                          </p>
                          <p className="mt-2 text-xs">
                            {item.is_published ? "Published" : "Draft"}
                          </p>
                          {item.created_at && (
                            <p className="mt-1 text-xs opacity-50">
                              {new Date(item.created_at).toLocaleString()}
                            </p>
                          )}
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            title="Publish or unpublish"
                            onClick={() => void toggleAnnouncement(item)}
                            className="rounded-lg bg-[#EFE3CC] p-2"
                          >
                            {item.is_published ? (
                              <Eye size={17} />
                            ) : (
                              <EyeOff size={17} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Edit"
                            onClick={() => editAnnouncement(item)}
                            className="rounded-lg bg-[#EFE3CC] p-2"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete"
                            onClick={() => deleteAnnouncement(item)}
                            className="rounded-lg bg-red-50 p-2 text-red-700"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}

                  {announcements.length === 0 && (
                    <p className="py-6 text-center text-sm opacity-60">
                      No announcements yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      {/* ================================== */}
      {/* CUSTOM CONFIRMATION MODAL */}
      {/* ================================== */}

      {confirmationDialog && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeConfirmation();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmation-title"
            className="w-full max-w-md rounded-3xl bg-[#F9F5EF] p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF0C2] text-[#9A6500]">
                <AlertTriangle size={25} />
              </div>

              <button
                type="button"
                onClick={closeConfirmation}
                disabled={dialogBusy}
                className="rounded-full p-2 transition hover:bg-[#EFE3CC] disabled:opacity-40"
                aria-label="Close confirmation modal"
              >
                <X size={20} />
              </button>
            </div>

            <h3
              id="confirmation-title"
              className="text-xl font-bold text-[#2D2A26]"
            >
              {confirmationDialog.title}
            </h3>

            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#625B52]">
              {confirmationDialog.message}
            </p>

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeConfirmation}
                disabled={dialogBusy}
                className="rounded-xl bg-[#EFE3CC] px-5 py-3 text-sm font-semibold text-[#2D2A26] transition hover:bg-[#E4D5B9] disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={() => void handleDialogConfirm()}
                disabled={dialogBusy}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#C73E1D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#A83218] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {dialogBusy ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} />
                    {confirmationDialog.confirmText}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}