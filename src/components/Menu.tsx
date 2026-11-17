import React, { useMemo, useState } from "react";
import {
  Home,
  LayoutGrid,
  ShoppingCart,
  Star,
  Search,
  Plus,
  Minus,
  CakeSlice,
  Utensils,
  Coffee,
  Popcorn,
  IceCream,
  X,
  Pencil,
  Sparkles,
} from "lucide-react";

type Category = "All" | "Burgers" | "Meals" | "Snacks" | "Drinks" | "Desserts";

type MenuItem = {
  id: number;
  name: string;
  price: number;
  category: Exclude<Category, "All">;
  emoji: string;
  accent: string;
  description?: string;
};

type Cart = Record<number, number>;

type MenuProps = {
  studentName?: string;
  rewardPoints?: number;
  onNavigate?: (page: "home" | "menu" | "checkout" | "rewards") => void;
  onCheckout?: (items: { item: MenuItem; quantity: number }[], total: number) => void;
};

const MENU_ITEMS: MenuItem[] = [
  { id: 1, name: "Blueberry Cheesecake", price: 150, category: "Desserts", emoji: "🍰", accent: "#DCC9A4" },
  { id: 2, name: "Chicken Adobo", price: 100, category: "Meals", emoji: "🍗", accent: "#A5C99C" },
  { id: 3, name: "Ramen Mamen", price: 100, category: "Meals", emoji: "🍜", accent: "#FFD5C6" },
  { id: 4, name: "Sisigsilog", price: 100, category: "Meals", emoji: "🍳", accent: "#F9DA8A" },
  { id: 5, name: "French Fries", price: 50, category: "Snacks", emoji: "🍟", accent: "#AEAEAE" },
  { id: 6, name: "Iced Drink", price: 70, category: "Drinks", emoji: "🥤", accent: "#FF7A5A" },
];

const RECENT_ORDERS = [
  { name: "Sisigsilog", price: 100, emoji: "🍳", color: "#EFE3CC" },
  { name: "Pizza", price: 70, emoji: "🍕", color: "#D3E5CC" },
  { name: "Fries", price: 50, emoji: "🍟", color: "#FFD5C6" },
];

const CATEGORIES: { name: Category; icon: React.ReactNode }[] = [
  { name: "All", icon: <LayoutGrid size={27} /> },
  { name: "Burgers", icon: <Utensils size={27} /> },
  { name: "Meals", icon: <Utensils size={27} /> },
  { name: "Snacks", icon: <Popcorn size={27} /> },
  { name: "Drinks", icon: <Coffee size={27} /> },
  { name: "Desserts", icon: <CakeSlice size={27} /> },
];

const peso = (amount: number) =>
  `₱${amount.toLocaleString("en-PH", { maximumFractionDigits: 0 })}`;

export default function Menu({
  studentName = "Mary Rusi Mae Marie",
  rewardPoints = 120,
  onNavigate,
  onCheckout,
}: MenuProps) {
  const [category, setCategory] = useState<Category>("All");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Cart>({});
  const [showCartMobile, setShowCartMobile] = useState(false);

  const filteredItems = useMemo(
    () =>
      MENU_ITEMS.filter((item) => {
        const matchesCategory = category === "All" || item.category === category;
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase().trim());
        return matchesCategory && matchesSearch;
      }),
    [category, search]
  );

  const cartItems = useMemo(
    () =>
      MENU_ITEMS.filter((item) => (cart[item.id] ?? 0) > 0).map((item) => ({
        item,
        quantity: cart[item.id],
      })),
    [cart]
  );

  const cartCount = cartItems.reduce((sum, row) => sum + row.quantity, 0);
  const subtotal = cartItems.reduce((sum, row) => sum + row.item.price * row.quantity, 0);

  const changeQuantity = (id: number, amount: number) => {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] ?? 0) + amount;
      if (quantity <= 0) delete next[id];
      else next[id] = quantity;
      return next;
    });
  };

  const handleCheckout = () => {
    if (!cartItems.length) return;
    onCheckout?.(cartItems, subtotal);
    onNavigate?.("checkout");
  };

  return (
    <div className="kt-menu-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&display=swap');
        .kt-menu-page{min-height:100vh;background:#F0E8DC;padding:clamp(12px,2.5vw,42px);color:#2D2A26;font-family:'Poppins',sans-serif;box-sizing:border-box}
        .kt-menu-page *{box-sizing:border-box}
        .kt-shell{max-width:1640px;min-height:calc(100vh - 84px);margin:0 auto;background:#F9F5EF;border-radius:20px;padding:24px;display:grid;grid-template-columns:260px minmax(0,1fr) 310px;gap:24px}
        .kt-sidebar{display:flex;flex-direction:column;min-width:0;padding:0 10px}
        .kt-logo{width:97px;height:91px;border-radius:20px;background:#F6CC5E;display:grid;place-items:center;font-size:32px;font-weight:600;margin:0 auto 26px}
        .kt-profile{text-align:center;font-size:18px;font-weight:600;margin-bottom:42px;overflow-wrap:anywhere}
        .kt-nav{display:grid;gap:12px}
        .kt-nav button{border:0;background:transparent;color:#2D2A26;display:flex;align-items:center;gap:16px;text-align:left;padding:14px;border-radius:18px;font:500 17px 'Poppins',sans-serif;cursor:pointer}
        .kt-nav button.active{background:#C73E1D;color:white}
        .kt-nav-icon{width:48px;height:47px;border-radius:14px;background:rgba(255,255,255,.8);display:grid;place-items:center;flex-shrink:0}
        .kt-nav button.active .kt-nav-icon{background:rgba(255,255,255,.18)}
        .kt-sidebar-reward{margin-top:auto;background:#A5C99C;border-radius:20px;padding:22px 20px;min-height:190px;position:relative;overflow:hidden}
        .kt-sidebar-reward strong{font-size:19px;display:block;max-width:145px}
        .kt-sidebar-reward p{font-size:14px;line-height:1.55;margin:12px 0 0;max-width:155px}
        .kt-sidebar-reward svg{position:absolute;right:13px;bottom:16px;opacity:.22}
        .kt-main{background:rgba(255,255,255,.55);border-radius:20px;padding:24px;min-width:0}
        .kt-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin-bottom:24px}
        .kt-heading h1{font-size:clamp(28px,3vw,39px);line-height:1.25;margin:0;font-weight:700}
        .kt-heading p{font-size:16px;margin:8px 0 0}
        .kt-tools{display:flex;gap:12px;align-items:center}
        .kt-search{height:56px;width:min(230px,25vw);border:0;border-radius:16px;background:#DCC9A4;padding:0 16px;display:flex;align-items:center;gap:9px}
        .kt-search input{min-width:0;width:100%;border:0;outline:0;background:transparent;font:14px 'Poppins',sans-serif;color:#2D2A26}
        .kt-cart-mobile{display:none}
        .kt-categories{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;margin-bottom:24px}
        .kt-category{border:0;background:#EFEADE;border-radius:20px;min-height:108px;padding:12px 5px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:9px;color:rgba(45,42,38,.75);font:500 13px 'Poppins',sans-serif;cursor:pointer}
        .kt-category.active{background:rgba(255,255,255,.85);box-shadow:1px 0 13px -2px rgba(0,0,0,.18);color:#2D2A26;font-weight:600}
        .kt-section-title{font-size:21px;font-weight:600;margin:0 0 16px}
        .kt-product-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
        .kt-product{background:rgba(240,232,220,.59);border-radius:22px;padding:18px 13px 14px;min-width:0;min-height:238px;display:flex;flex-direction:column;align-items:center;text-align:center}
        .kt-food-circle{height:92px;width:96px;border-radius:50%;display:grid;place-items:center;font-size:48px;margin-bottom:12px;flex-shrink:0}
        .kt-product h3{font-size:15px;line-height:1.35;font-weight:600;min-height:40px;margin:0 0 8px}
        .kt-product-bottom{width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:auto}
        .kt-product-price{font-size:20px;font-weight:700;white-space:nowrap}
        .kt-add{border:0;background:transparent;color:#2D2A26;padding:0;cursor:pointer;display:grid;place-items:center}
        .kt-order-panel{background:rgba(255,255,255,.55);border-radius:20px;padding:8px 4px 16px;min-width:0;display:flex;flex-direction:column}
        .kt-points-banner{background:#F9DA89;border-radius:20px;min-height:145px;padding:24px 18px;position:relative;overflow:hidden}
        .kt-points-banner strong{display:block;font-size:18px;line-height:1.4;max-width:175px}
        .kt-points-banner span{display:block;font-size:13px;margin-top:12px}
        .kt-points-banner svg{position:absolute;right:14px;bottom:8px;opacity:.18}
        .kt-order-title{display:flex;justify-content:space-between;align-items:center;margin:24px 8px 16px}
        .kt-order-title h2{font-size:21px;margin:0;font-weight:600}
        .kt-edit{border:0;background:transparent;color:#C73E1D;font:600 13px 'Poppins',sans-serif;cursor:pointer}
        .kt-order-list{display:grid;gap:16px}
        .kt-order-row{display:grid;grid-template-columns:58px minmax(0,1fr) auto;gap:10px;align-items:center}
        .kt-order-thumb{width:58px;height:58px;border-radius:15px;display:grid;place-items:center;font-size:29px}
        .kt-order-info{min-width:0}
        .kt-order-info strong{font:500 14px 'Inter',sans-serif;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
        .kt-qty{display:flex;align-items:center;gap:7px;margin-top:7px}
        .kt-qty button{border:0;background:#C73E1D;color:white;border-radius:8px;width:23px;height:23px;display:grid;place-items:center;cursor:pointer}
        .kt-qty span{font:600 13px 'Inter',sans-serif;min-width:12px;text-align:center}
        .kt-line-price{font:700 14px 'Inter',sans-serif;white-space:nowrap}
        .kt-empty{padding:25px 8px;text-align:center;color:#777;font-size:13px}
        .kt-divider{border:0;border-top:1px dashed #8d8377;margin:22px 0 16px}
        .kt-subtotal{display:flex;justify-content:space-between;align-items:center;margin:0 8px 18px;font-size:15px}
        .kt-subtotal strong{font:700 17px 'Inter',sans-serif}
        .kt-checkout{margin-top:auto;width:100%;min-height:58px;border:0;border-radius:16px;background:#2D2A26;color:white;font:600 17px 'Poppins',sans-serif;cursor:pointer}
        .kt-checkout:disabled{opacity:.45;cursor:not-allowed}
        @media(max-width:1200px){.kt-shell{grid-template-columns:210px minmax(0,1fr);}.kt-order-panel{grid-column:2;display:none}.kt-order-panel.mobile-open{display:flex}.kt-cart-mobile{display:grid;border:0;background:#2D2A26;color:white;border-radius:14px;width:56px;height:56px;place-items:center;position:relative}.kt-cart-mobile b{position:absolute;right:-5px;top:-5px;background:#C73E1D;color:white;border-radius:50%;font:600 11px 'Inter',sans-serif;padding:4px 6px}}
        @media(max-width:760px){.kt-menu-page{padding:0}.kt-shell{min-height:100vh;border-radius:0;padding:14px;display:flex;flex-direction:column;gap:14px}.kt-sidebar{padding:0;display:grid;grid-template-columns:58px 1fr;align-items:center;gap:10px}.kt-logo{width:54px;height:54px;font-size:21px;border-radius:14px;margin:0}.kt-profile{text-align:left;margin:0;font-size:15px}.kt-nav{grid-column:1/-1;display:flex;gap:7px;overflow-x:auto}.kt-nav button{padding:8px;border-radius:13px;gap:7px;font-size:12px;white-space:nowrap}.kt-nav-icon{width:34px;height:34px;border-radius:10px}.kt-sidebar-reward{display:none}.kt-main{padding:16px}.kt-heading{align-items:center}.kt-heading p{font-size:13px}.kt-search{width:100%;height:46px}.kt-tools{flex:1;justify-content:flex-end}.kt-categories{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.kt-category{min-height:83px;font-size:12px}.kt-product-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.kt-product{min-height:210px;padding:14px 9px}.kt-food-circle{width:76px;height:76px;font-size:40px}.kt-product h3{font-size:13px}.kt-product-price{font-size:17px}.kt-order-panel{grid-column:auto}.kt-order-panel.mobile-open{display:flex}}
        @media(max-width:390px){.kt-heading{flex-wrap:wrap}.kt-tools{width:100%}.kt-product-grid{grid-template-columns:1fr 1fr}}
      `}</style>

      <div className="kt-shell">
        <aside className="kt-sidebar">
          <div className="kt-logo">MR</div>
          <div className="kt-profile">{studentName}</div>
          <nav className="kt-nav" aria-label="Main navigation">
            <button onClick={() => onNavigate?.("home")}><span className="kt-nav-icon"><Home size={21} /></span>Home</button>
            <button className="active" onClick={() => onNavigate?.("menu")}><span className="kt-nav-icon"><LayoutGrid size={21} /></span>Menu</button>
            <button onClick={() => onNavigate?.("checkout")}><span className="kt-nav-icon"><ShoppingCart size={21} /></span>Checkout</button>
            <button onClick={() => onNavigate?.("rewards")}><span className="kt-nav-icon"><Star size={21} /></span>Rewards</button>
          </nav>
          <div className="kt-sidebar-reward">
            <strong>Earn Points</strong>
            <p>Every order adds reward points.</p>
            <Sparkles size={78} />
          </div>
        </aside>

        <main className="kt-main">
          <div className="kt-heading">
            <div>
              <h1>Menu</h1>
              <p>Choose your items</p>
            </div>
            <div className="kt-tools">
              <label className="kt-search">
                <Search size={19} />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search menu..." aria-label="Search menu" />
              </label>
              <button className="kt-cart-mobile" onClick={() => setShowCartMobile((open) => !open)} aria-label="Toggle order panel">
                <ShoppingCart size={22} /><b>{cartCount}</b>
              </button>
            </div>
          </div>

          <div className="kt-categories">
            {CATEGORIES.map((item) => (
              <button key={item.name} className={`kt-category ${category === item.name ? "active" : ""}`} onClick={() => setCategory(item.name)}>
                {item.icon}<span>{item.name}</span>
              </button>
            ))}
          </div>

          <h2 className="kt-section-title">All items</h2>
          <div className="kt-product-grid">
            {filteredItems.map((item) => (
              <article className="kt-product" key={item.id}>
                <div className="kt-food-circle" style={{ background: item.accent }}>{item.emoji}</div>
                <h3>{item.name}</h3>
                <div className="kt-product-bottom">
                  <span className="kt-product-price">{peso(item.price)}</span>
                  <button className="kt-add" onClick={() => changeQuantity(item.id, 1)} aria-label={`Add ${item.name} to order`}>
                    <Plus size={31} strokeWidth={3} />
                  </button>
                </div>
              </article>
            ))}
            {filteredItems.length === 0 && <p>No menu items match your search.</p>}
          </div>
        </main>

        <aside className={`kt-order-panel ${showCartMobile ? "mobile-open" : ""}`}>
          <div className="kt-points-banner">
            <strong>Earn points on every order</strong>
            <span>{rewardPoints} points · Redeem at Rewards</span>
            <Star size={78} />
          </div>
          <div className="kt-order-title">
            <h2>My order</h2>
            <button className="kt-edit" onClick={() => setCart({})}>Clear</button>
          </div>

          <div className="kt-order-list">
            {cartItems.length ? cartItems.map(({ item, quantity }) => (
              <div className="kt-order-row" key={item.id}>
                <div className="kt-order-thumb" style={{ background: item.accent }}>{item.emoji}</div>
                <div className="kt-order-info">
                  <strong>{item.name}</strong>
                  <div className="kt-qty">
                    <button onClick={() => changeQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}><Minus size={13} /></button>
                    <span>{quantity}</span>
                    <button onClick={() => changeQuantity(item.id, 1)} aria-label={`Add one ${item.name}`}><Plus size={13} /></button>
                  </div>
                </div>
                <span className="kt-line-price">{peso(item.price * quantity)}</span>
              </div>
            )) : (
              <div className="kt-empty">Your order is empty. Add something delicious!</div>
            )}
          </div>

          <hr className="kt-divider" />
          <div className="kt-subtotal"><span>Subtotal ({cartCount} items)</span><strong>{peso(subtotal)}</strong></div>
          <button className="kt-checkout" disabled={!cartCount} onClick={handleCheckout}>Go to checkout</button>
        </aside>
      </div>
    </div>
  );
}
