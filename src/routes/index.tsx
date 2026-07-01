import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ShoppingBag, MapPin, Phone, ChevronRight, ArrowLeft, Plus, Minus,
  User, Clock, X, Flame, Star, Sparkles, Send, Store, Wallet, Trash2,
  Utensils, Soup, GlassWater, CakeSlice, Fish, Salad, LogIn, Baby, Gift,
} from "lucide-react";
import logo from "@/assets/DANNAS_LOGO.png";
import heroBg from "@/assets/FOTO_2.png";
import { BRANCHES, CATEGORIES, CONTACT, COMBO_TIERS, COMBO_GUARNICIONES, COMBO_GUISOS, COMBO_ROLLOS, COMBO_EXTRAS, PHOTOS, formatPhone, type Branch, type Category, type Product, type ComboTier } from "@/lib/menu-data";
import { getLocalPointsBalance, loadCustomerData, loadLocalOrders, submitOrder } from "@/lib/order-system";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Danna's Comida China · Pide en línea" },
      { name: "description", content: "Sabor oriental rápido y delicioso. Pide desde tu sucursal favorita: Guerrero, Kino o Casa Blanca. Envío directo por WhatsApp." },
      { property: "og:title", content: "Danna's Comida China" },
      { property: "og:description", content: "Menú digital · Pide por WhatsApp desde tu sucursal favorita." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "theme-color", content: "#d60000" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&display=swap" },
    ],
  }),
  component: MenuApp,
});

/* ---------- Types & helpers ---------- */
type CartItem = {
  key: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
  variant?: string;
  extras?: string[];
  notes?: string;
};

const money = (n: number) => `$${n.toFixed(0)}`;

/* ---------- Root ---------- */
function MenuApp() {
  const [branchId, setBranchId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [productModal, setProductModal] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showBranchPicker, setShowBranchPicker] = useState(false);

  const branch = BRANCHES.find(b => b.id === branchId) ?? null;
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.qty * i.price, 0);

  // Force branch selection on first load
  useEffect(() => {
    if (!branchId) setShowBranchPicker(true);
  }, [branchId]);

  const addToCart = (item: CartItem) => {
    setCart(prev => {
      const existing = prev.find(p => p.key === item.key);
      if (existing) {
        return prev.map(p => p.key === item.key ? { ...p, qty: p.qty + item.qty } : p);
      }
      return [...prev, item];
    });
  };
  const updateQty = (key: string, delta: number) => {
    setCart(prev => prev.flatMap(p => {
      if (p.key !== key) return [p];
      const q = p.qty + delta;
      return q <= 0 ? [] : [{ ...p, qty: q }];
    }));
  };
  const clearCart = () => setCart([]);

  const goCategory = (c: Category) => {
    setActiveCategory(c);
    setTimeout(() => document.getElementById("productos")?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  };

  return (
    <div className="min-h-screen bg-oriental-pattern relative">
      {/* Decorative side panels (only visible en desktop, dan aire tipo mockup de app) */}
      <div aria-hidden className="hidden lg:block fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-oriental-dark opacity-50 mix-blend-multiply" />
        <div className="absolute top-10 left-10 text-white/10 font-display text-[10rem] leading-none select-none">DANNA'S</div>
        <div className="absolute bottom-10 right-10 text-white/10 font-display text-[8rem] leading-none select-none">中華料理</div>
      </div>

      {/* Columna tipo app móvil, centrada en desktop */}
      <main className="relative mx-auto w-full max-w-[520px] min-h-screen bg-white shadow-[0_0_60px_-10px_rgba(0,0,0,0.35)] pb-36">
        <Header
          branch={branch}
          cartCount={cartCount}
          onBranchClick={() => setShowBranchPicker(true)}
          onCartClick={() => setShowCart(true)}
          onAccountClick={() => setShowAccount(true)}
        />

        <Hero
          branch={branch}
          onStart={() => {
            if (!branch) { setShowBranchPicker(true); return; }
            document.getElementById("categorias")?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        <LoginCard onClick={() => setShowAccount(true)} />

        <GalleryStrip onPick={(cid) => {
          const c = CATEGORIES.find(x => x.id === cid);
          if (c) goCategory(c);
        }}/>

        {!activeCategory ? (
          <CategoryGrid onPick={goCategory} />
        ) : activeCategory.builder === "express-combo" ? (
          <ComboBuilder
            category={activeCategory}
            onBack={() => setActiveCategory(null)}
            onAdd={(item) => { addToCart(item); setActiveCategory(null); setShowCart(true); }}
          />
        ) : (
          <ProductList
            category={activeCategory}
            onBack={() => setActiveCategory(null)}
            onPick={(p) => setProductModal(p)}
          />
        )}

        <Branches
          activeId={branchId}
          onPick={(id) => { setBranchId(id); }}
        />

        <DeliverySection
          branch={branch}
          items={cart}
          total={cartTotal}
          onQty={updateQty}
          onClear={clearCart}
        />

        <FindUs branch={branch} />

        <Footer />
      </main>

      {/* Floating WhatsApp — clamped a la columna app */}
      <div className="fixed inset-x-0 bottom-24 z-40 pointer-events-none">
        <div className="mx-auto max-w-[520px] relative">
          <a
            href={branch ? `https://wa.me/52${branch.phone}` : "#"}
            onClick={(e) => { if (!branch) { e.preventDefault(); setShowBranchPicker(true); } }}
            className="pointer-events-auto absolute right-4 w-14 h-14 rounded-full bg-[#25D366] shadow-brand grid place-items-center text-white hover:scale-105 transition"
            aria-label="WhatsApp"
          >
            <WhatsAppIcon className="w-7 h-7" />
          </a>
        </div>
      </div>

      {/* Sticky cart bar (mobile) — clamped a la columna */}
      {cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 px-0">
          <div className="mx-auto max-w-[520px]">
            <button
              onClick={() => setShowCart(true)}
              className="w-full btn-brand btn-brand-hover px-5 py-4 flex items-center justify-between text-white shadow-float"
            >
              <span className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full bg-white/20 grid place-items-center">
                  <ShoppingBag className="w-5 h-5" />
                </span>
                <span className="text-left">
                  <span className="block text-[11px] uppercase tracking-widest opacity-80">Mi pedido</span>
                  <span className="block font-bold">{cartCount} producto{cartCount !== 1 ? "s" : ""}</span>
                </span>
              </span>
              <span className="flex items-center gap-2 font-extrabold text-lg">
                {money(cartTotal)} <ChevronRight className="w-5 h-5"/>
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showBranchPicker && (
        <BranchPicker
          activeId={branchId}
          onClose={() => branchId && setShowBranchPicker(false)}
          onPick={(id) => { setBranchId(id); setShowBranchPicker(false); }}
        />
      )}
      {productModal && (
        <ProductModal
          product={productModal}
          onClose={() => setProductModal(null)}
          onAdd={(item) => { addToCart(item); setProductModal(null); }}
        />
      )}
      {showCart && (
        <CartDrawer
          items={cart}
          total={cartTotal}
          onClose={() => setShowCart(false)}
          onQty={updateQty}
          onClear={clearCart}
          onCheckout={() => { setShowCart(false); setShowCheckout(true); }}
        />
      )}
      {showCheckout && (
        <CheckoutModal
          branch={branch}
          items={cart}
          total={cartTotal}
          onClose={() => setShowCheckout(false)}
        />
      )}
      {showAccount && (
        <AccountModalFunctional onClose={() => setShowAccount(false)} />
      )}
    </div>

  );
}

/* ---------- Header ---------- */
function Header({ branch, cartCount, onBranchClick, onCartClick, onAccountClick }: {
  branch: { name: string } | null;
  cartCount: number;
  onBranchClick: () => void;
  onCartClick: () => void;
  onAccountClick: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-border">
      <div className="px-3 py-2.5 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
        <img src={logo} alt="Danna's" className="w-10 h-10 rounded-full ring-2 ring-brand-red shadow-sm shrink-0" />

        <button
          onClick={onBranchClick}
          className="min-w-0 flex items-center gap-1.5 rounded-full bg-brand-red text-white px-3 py-2 hover:brightness-105 transition"
        >
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="font-bold truncate text-[13px] leading-none">
            {branch ? branch.name.replace("Sucursal ", "") : "Elige sucursal"}
          </span>
          <ChevronRight className="w-3.5 h-3.5 ml-auto shrink-0 opacity-80"/>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={onAccountClick}
            className="w-9 h-9 grid place-items-center rounded-full border border-border hover:bg-muted transition"
            aria-label="Mi cuenta"
          >
            <User className="w-4 h-4 text-brand-black" />
          </button>
          <button
            onClick={onCartClick}
            className="relative w-9 h-9 grid place-items-center rounded-full bg-brand-black text-white hover:bg-brand-red transition"
            aria-label="Mi pedido"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-gold text-brand-black text-[10px] font-bold grid place-items-center">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

/* ---------- Hero (foto de fondo + velo rojo) ---------- */
function Hero({ branch, onStart }: { branch: { name: string; phone: string } | null; onStart: () => void }) {
  return (
    <section className="relative overflow-hidden text-white">
      {/* Foto de fondo */}
      <img
        src={heroBg}
        alt=""
        aria-hidden
        className="absolute inset-0 w-full h-full object-cover"
      />
      {/* Velo rojo + oscurecimiento */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-black/85 via-brand-red/70 to-brand-black/95 mix-blend-multiply" />
      <div className="absolute inset-0 bg-brand-red/25" />
      <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-brand-gold/20 blur-3xl" />
      <div className="absolute -bottom-16 -left-16 w-56 h-56 rounded-full bg-brand-red/40 blur-3xl" />

      <div className="relative px-5 pt-8 pb-7 text-center">
        {/* Logo grande centrado */}
        <div className="relative mx-auto w-36 h-36">
          <div className="absolute inset-0 rounded-full bg-brand-gold/25 blur-2xl" />
          <div className="relative w-full h-full rounded-full bg-white/5 ring-4 ring-brand-gold/60 backdrop-blur-sm grid place-items-center shadow-2xl">
            <img src={logo} alt="Danna's Comida China" className="w-28 h-28 object-contain drop-shadow-2xl" />
          </div>
        </div>

        <h1 className="mt-4 text-4xl sm:text-5xl font-display leading-none tracking-wide">
          DANNA'S <span className="text-gold-gradient">COMIDA CHINA</span>
        </h1>

        <p className="mt-4 text-[15px] font-medium text-white/95 leading-snug px-2 italic">
          "{CONTACT.slogan}"
        </p>

        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            onClick={onStart}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[13px] font-bold uppercase tracking-widest bg-white text-brand-red shadow-brand hover:brightness-105 active:translate-y-px transition"
          >
            Ver menú <ChevronRight className="w-4 h-4" />
          </button>
          <a
            href={`https://wa.me/52${CONTACT.phone}`}
            className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-[13px] font-bold uppercase tracking-widest bg-brand-black text-brand-gold border border-brand-gold/50 shadow-brand hover:brightness-125 transition"
          >
            <WhatsAppIcon className="w-4 h-4 text-brand-gold" /> WhatsApp
          </a>
        </div>

        {/* Aviso descanso sábados */}
        <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-brand-gold text-brand-black px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-widest shadow-brand">
          <Clock className="w-3.5 h-3.5" />
          {CONTACT.restDay}
        </div>

        {/* Contacto + IG */}
        <div className="mt-4 flex items-center justify-center gap-4 text-[12px] text-white/90">
          <a href={`tel:${CONTACT.phone}`} className="inline-flex items-center gap-1.5 hover:text-brand-gold transition">
            <Phone className="w-3.5 h-3.5 text-brand-gold" />
            <span className="font-bold">{formatPhone(CONTACT.phone)}</span>
          </a>
          <span className="opacity-40">·</span>
          <a href={CONTACT.instagramUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:text-brand-gold transition">
            <InstagramIcon className="w-3.5 h-3.5 text-brand-gold" />
            <span className="font-bold">@{CONTACT.instagram}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ---------- Login card (INICIA SESIÓN) ---------- */
function LoginCard({ onClick }: { onClick: () => void }) {
  return (
    <section className="px-4 -mt-4 relative z-10">
      <div className="rounded-2xl bg-white border border-border shadow-brand p-3 flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-red-50 grid place-items-center text-brand-red shrink-0">
          <LogIn className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-extrabold text-[15px] leading-tight text-brand-black">INICIA SESIÓN</div>
          <div className="text-[12px] text-muted-foreground leading-tight">Acumula puntos y recibe promociones</div>
        </div>
        <button
          onClick={onClick}
          className="shrink-0 rounded-full bg-brand-black text-white text-[12px] font-bold uppercase tracking-widest px-4 py-2 hover:bg-brand-red transition"
        >
          Entrar
        </button>
      </div>
    </section>
  );
}


/* ---------- Gallery strip (2 fotos grandes, peek estilo app) ---------- */
function GalleryStrip({ onPick }: { onPick: (id: string) => void }) {
  const items = [
    { id: "principales", label: "Teppanyaki", img: PHOTOS.foto4 },
    { id: "arroces", label: "Yakimeshi", img: PHOTOS.foto1 },
    { id: "sopas-ramen", label: "Ramen & Sopas", img: PHOTOS.foto2 },
    { id: "entradas-especiales", label: "Especiales", img: PHOTOS.foto6 },
    { id: "entradas", label: "Entradas", img: PHOTOS.foto3 },
    { id: "postres", label: "Postres", img: PHOTOS.foto5 },
  ];
  return (
    <section className="pl-4 py-6">
      <div className="flex gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory pr-4">
        {items.map(it => (
          <button
            key={it.id}
            onClick={() => onPick(it.id)}
            className="relative shrink-0 snap-start w-[78%] h-64 rounded-3xl overflow-hidden group card-lift"
          >
            <img src={it.img} alt={it.label} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
          </button>
        ))}
      </div>
    </section>
  );
}

/* ---------- Category grid ---------- */
/* SVG iconos temáticos: sushi roll simple + sushi con estrella */
const SushiRollIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="3.5" fill="currentColor" opacity="0.35" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
);
const SushiStarIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="13" r="7.5" />
    <circle cx="11" cy="13" r="3" fill="currentColor" opacity="0.35" />
    <path d="M18.5 4l1 2.2 2.4.25-1.8 1.6.5 2.35L18.5 9.2 16.4 10.4l.5-2.35-1.8-1.6L17.5 6.2z" fill="currentColor" stroke="none"/>
  </svg>
);

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  entradas: <Soup className="w-5 h-5" />,
  saludable: <Salad className="w-5 h-5" />,
  kids: <Baby className="w-5 h-5" />,
  platillos: <Fish className="w-5 h-5" />,
  express: <Flame className="w-5 h-5" />,
  paquetes: <Gift className="w-5 h-5" />,
  "sushis-clasicos": <SushiRollIcon className="w-5 h-5" />,
  "sushis-especiales": <SushiStarIcon className="w-5 h-5" />,
  postres: <CakeSlice className="w-5 h-5" />,
  bebidas: <GlassWater className="w-5 h-5" />,
};

function CategoryGrid({ onPick }: { onPick: (c: Category) => void }) {
  // Destacados primero: express + paquetes
  const featuredIds = ["express", "paquetes"];
  const featured = featuredIds
    .map(id => CATEGORIES.find(c => c.id === id))
    .filter(Boolean) as Category[];
  const rest = CATEGORIES.filter(c => !featuredIds.includes(c.id));

  const renderCard = (c: Category, highlight: boolean) => (
    <button
      key={c.id}
      onClick={() => onPick(c)}
      className={`group relative rounded-2xl overflow-hidden aspect-[4/3] card-lift text-left shadow-brand ${
        highlight ? "ring-2 ring-brand-gold shadow-[0_0_25px_-4px_rgba(217,164,65,0.75)]" : ""
      }`}
    >
      {highlight && (
        <span aria-hidden className="absolute -inset-1 rounded-3xl bg-brand-gold/40 blur-xl opacity-70 animate-pulse pointer-events-none" />
      )}
      <img src={c.image} alt={c.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-500" />
      <div className={`absolute inset-0 ${highlight ? "bg-gradient-to-t from-black/95 via-brand-red/60 to-black/40" : "bg-gradient-to-t from-black/90 via-black/55 to-black/30"}`} />

      {/* Icono circular arriba-izq */}
      <span className={`absolute top-2 left-2 w-10 h-10 rounded-full grid place-items-center shadow-brand ${
        highlight ? "bg-brand-gold text-brand-black" : "bg-brand-red text-white"
      }`}>
        {CATEGORY_ICONS[c.id] ?? <Utensils className="w-5 h-5" />}
      </span>

      {/* Badge arriba-der */}
      {c.builder === "express-combo" ? (
        <span className="absolute top-2 right-2 rounded-full bg-brand-gold text-brand-black text-[9px] font-extrabold px-2 py-0.5 uppercase tracking-widest shadow-brand">
          Combo
        </span>
      ) : highlight ? (
        <span className="absolute top-2 right-2 rounded-full bg-brand-gold text-brand-black text-[9px] font-extrabold px-2 py-0.5 uppercase tracking-widest shadow-brand">
          Destacado
        </span>
      ) : (
        <span className="absolute top-2 right-2 rounded-full bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 border border-white/10">
          {c.products.length}
        </span>
      )}

      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
        <div className="font-display text-lg leading-tight uppercase">{c.name}</div>
        <div className="text-[10px] uppercase tracking-widest text-white/70 truncate">
          {c.tagline ?? c.nameEn}
        </div>
        <div className={`mt-1 text-[11px] font-bold uppercase tracking-widest inline-flex items-center gap-1 ${highlight ? "text-brand-gold" : "text-brand-gold"}`}>
          {c.builder === "express-combo" ? "Arma tu combo" : highlight ? "Ver ahora" : "Ver menú"} <ChevronRight className="w-3 h-3" />
        </div>
      </div>
    </button>
  );

  return (
    <section id="categorias" className="px-4 py-6">
      <div className="mb-4">
        <div className="text-xs uppercase tracking-[0.25em] text-brand-red font-bold">Menú</div>
        <h2 className="text-3xl sm:text-4xl font-display">ELIGE UNA CATEGORÍA</h2>
      </div>

      {/* Destacados */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-brand-gold" />
          <span className="text-[10px] uppercase tracking-[0.25em] font-extrabold text-brand-gold">Los favoritos</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {featured.map(c => renderCard(c, true))}
        </div>
      </div>

      {/* Resto */}
      <div className="grid grid-cols-2 gap-3">
        {rest.map(c => renderCard(c, false))}
      </div>
    </section>
  );
}

/* ---------- Product list ---------- */
function ProductList({ category, onBack, onPick }: {
  category: Category; onBack: () => void; onPick: (p: Product) => void;
}) {
  const minPrice = (p: Product) => p.price ?? Math.min(...(p.variants?.map(v => v.price ?? 0) ?? [0]));
  return (
    <section id="productos" className="px-4 py-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-bold text-brand-red mb-4 hover:underline"
      >
        <ArrowLeft className="w-4 h-4" /> Volver a categorías
      </button>
      <div className="mb-4">
        <div className="text-xs uppercase tracking-[0.25em] text-brand-red font-bold">{category.nameEn}</div>
        <h2 className="text-3xl sm:text-4xl font-display">{category.name.toUpperCase()}</h2>
      </div>
      <div className="grid gap-3">
        {category.products.map(p => (
          <article key={p.id} className="flex gap-3 rounded-2xl border border-border p-3 bg-white card-lift">
            <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted shrink-0 relative">
              <img src={category.image} alt={p.name} className="w-full h-full object-cover" />
              {p.tags?.[0] && (
                <span className="absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-brand-red text-white uppercase tracking-wider">
                  {p.tags[0]}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 flex flex-col">
              <h3 className="font-bold leading-tight text-[15px]">{p.name}</h3>
              {p.description && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{p.description}</p>
              )}
              <div className="flex flex-wrap gap-1 mt-1">
                {p.tags?.slice(1).map(t => <TagChip key={t} tag={t} />)}
              </div>
              <div className="mt-auto pt-2 flex items-center justify-between">
                <span className="font-extrabold text-brand-red">
                  {p.variants && !p.price ? `desde ${money(minPrice(p))}` : money(p.price ?? 0)}
                </span>
                <button
                  onClick={() => onPick(p)}
                  className="btn-brand btn-brand-hover text-white text-xs font-bold rounded-full px-3 py-2 inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Agregar
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function TagChip({ tag }: { tag: string }) {
  const map: Record<string, { bg: string; icon: React.ReactNode }> = {
    Picante: { bg: "bg-red-100 text-red-700", icon: <Flame className="w-3 h-3" /> },
    Especial: { bg: "bg-amber-100 text-amber-800", icon: <Sparkles className="w-3 h-3" /> },
    Favorito: { bg: "bg-yellow-100 text-yellow-800", icon: <Star className="w-3 h-3" /> },
    Caliente: { bg: "bg-orange-100 text-orange-700", icon: <Flame className="w-3 h-3" /> },
    Nuevo: { bg: "bg-emerald-100 text-emerald-700", icon: <Sparkles className="w-3 h-3" /> },
  };
  const cfg = map[tag] ?? map.Especial;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.bg}`}>
      {cfg.icon}{tag}
    </span>
  );
}

/* ---------- Product modal ---------- */
function ProductModal({ product, onClose, onAdd }: {
  product: Product; onClose: () => void; onAdd: (item: CartItem) => void;
}) {
  const [variantIdx, setVariantIdx] = useState(0);
  const [selectedExtras, setSelectedExtras] = useState<Record<string, boolean>>({});
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");

  const variant = product.variants?.[variantIdx];
  const basePrice = variant?.price ?? product.price ?? 0;
  const extrasTotal = product.extras?.reduce((s, e) => s + (selectedExtras[e.label] ? e.price : 0), 0) ?? 0;
  const unitPrice = basePrice + extrasTotal;
  const total = unitPrice * qty;

  const handleAdd = () => {
    const chosenExtras = product.extras?.filter(e => selectedExtras[e.label]).map(e => e.label) ?? [];
    const key = [product.id, variant?.label ?? "", chosenExtras.join("|"), notes].join("::");
    onAdd({
      key,
      productId: product.id,
      name: product.name + (variant ? ` — ${variant.label}` : ""),
      price: unitPrice,
      qty,
      variant: variant?.label,
      extras: chosenExtras,
      notes: notes || undefined,
    });
  };

  return (
    <ModalShell onClose={onClose}>
      <div className="relative h-52 bg-oriental-pattern">
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <button onClick={onClose} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 grid place-items-center">
          <X className="w-4 h-4" />
        </button>
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="font-display text-3xl leading-tight">{product.name}</h3>
          {product.description && <p className="text-sm opacity-90 mt-1">{product.description}</p>}
        </div>
      </div>
      <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
        {product.variants && (
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">{product.variantLabel ?? "Elige una opción"}</div>
            <div className="grid gap-2">
              {product.variants.map((v, i) => (
                <button
                  key={v.label}
                  onClick={() => setVariantIdx(i)}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 transition text-left ${i === variantIdx ? "border-brand-red bg-red-50" : "border-border"}`}
                >
                  <span className="font-medium">{v.label}</span>
                  <span className="font-bold text-brand-red">{v.price ? money(v.price) : ""}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {product.extras && (
          <div>
            <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Extras opcionales</div>
            <div className="grid gap-2">
              {product.extras.map(e => (
                <label key={e.label} className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer ${selectedExtras[e.label] ? "border-brand-red bg-red-50" : "border-border"}`}>
                  <span className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={!!selectedExtras[e.label]}
                      onChange={(ev) => setSelectedExtras(prev => ({ ...prev, [e.label]: ev.target.checked }))}
                      className="accent-brand-red w-4 h-4"
                    />
                    <span className="text-sm">{e.label}</span>
                  </span>
                  <span className="text-brand-red font-bold text-sm">+{money(e.price)}</span>
                </label>
              ))}
            </div>
          </div>
        )}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Notas especiales</div>
          <textarea
            value={notes} onChange={e => setNotes(e.target.value)}
            placeholder="Sin cebolla, extra picante..."
            className="w-full rounded-xl border border-border p-3 text-sm min-h-[64px] focus:outline-none focus:border-brand-red"
          />
        </div>
      </div>
      <div className="border-t border-border p-4 flex items-center gap-3 bg-white">
        <div className="flex items-center rounded-full border-2 border-border">
          <button onClick={() => setQty(q => Math.max(1, q - 1))} className="w-10 h-10 grid place-items-center"><Minus className="w-4 h-4" /></button>
          <span className="w-8 text-center font-bold">{qty}</span>
          <button onClick={() => setQty(q => q + 1)} className="w-10 h-10 grid place-items-center"><Plus className="w-4 h-4" /></button>
        </div>
        <button
          onClick={handleAdd}
          className="flex-1 btn-brand btn-brand-hover text-white rounded-full py-3.5 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2"
        >
          Agregar · {money(total)}
        </button>
      </div>
    </ModalShell>
  );
}

/* ---------- Cart drawer ---------- */
function CartDrawer({ items, total, onClose, onQty, onClear, onCheckout }: {
  items: CartItem[]; total: number; onClose: () => void;
  onQty: (key: string, delta: number) => void; onClear: () => void; onCheckout: () => void;
}) {
  return (
    <ModalShell onClose={onClose} side="right">
      <div className="p-4 border-b border-border flex items-center justify-between bg-brand-black text-white">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Danna's</div>
          <h3 className="font-display text-2xl">MI PEDIDO</h3>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 grid place-items-center"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-4 space-y-3 flex-1 overflow-y-auto">
        {items.length === 0 && (
          <div className="text-center py-14 text-muted-foreground">
            <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-40" />
            <p className="font-bold text-brand-black">Tu pedido está vacío</p>
            <p className="text-sm">Agrega platillos desde una categoría.</p>
          </div>
        )}
        {items.map(it => (
          <div key={it.key} className="rounded-2xl border border-border p-3">
            <div className="flex justify-between gap-3">
              <div className="min-w-0">
                <div className="font-bold text-sm">{it.name}</div>
                {it.extras && it.extras.length > 0 && (
                  <div className="text-xs text-muted-foreground mt-0.5">+ {it.extras.join(", ")}</div>
                )}
                {it.notes && <div className="text-xs italic text-muted-foreground mt-0.5">"{it.notes}"</div>}
              </div>
              <div className="font-extrabold text-brand-red shrink-0">{money(it.price * it.qty)}</div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center rounded-full border border-border">
                <button onClick={() => onQty(it.key, -1)} className="w-8 h-8 grid place-items-center"><Minus className="w-3 h-3" /></button>
                <span className="w-7 text-center text-sm font-bold">{it.qty}</span>
                <button onClick={() => onQty(it.key, +1)} className="w-8 h-8 grid place-items-center"><Plus className="w-3 h-3" /></button>
              </div>
              <span className="text-xs text-muted-foreground">{money(it.price)} c/u</span>
            </div>
          </div>
        ))}
      </div>
      {items.length > 0 && (
        <div className="border-t border-border p-4 space-y-3 bg-white">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-bold">{money(total)}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={onClear} className="px-3 py-3 rounded-full border-2 border-border text-sm font-bold text-brand-black hover:bg-muted inline-flex items-center gap-1">
              <Trash2 className="w-4 h-4" /> Vaciar
            </button>
            <button onClick={onCheckout} className="flex-1 btn-brand btn-brand-hover text-white rounded-full py-3.5 font-bold uppercase tracking-widest text-sm">
              Continuar →
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/* ---------- Checkout ---------- */
function CheckoutModal({ branch, items, total, onClose }: {
  branch: Branch | null;
  items: CartItem[]; total: number; onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"domicilio" | "recoger">("domicilio");
  const [address, setAddress] = useState("");
  const [colonia, setColonia] = useState("");
  const [reference, setReference] = useState("");
  const [payment, setPayment] = useState<"efectivo" | "transferencia">("efectivo");
  const [cashWith, setCashWith] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState("");

  const buildMessage = () => {
    const lines = [
      `*Nuevo pedido — Danna's Comida China*`,
      `Sucursal: ${branch?.name ?? "-"}`,
      ``,
      `*Cliente:* ${name || "-"}`,
      `*Tel:* ${phone || "-"}`,
      `*Entrega:* ${mode === "domicilio" ? "A domicilio" : "Pasar a recoger"}`,
      ...(mode === "domicilio" ? [`*Dirección:* ${address}`, `*Colonia:* ${colonia}`, `*Ref:* ${reference}`] : []),
      ``,
      `*Productos:*`,
      ...items.map(i => `• ${i.qty} × ${i.name}${i.extras?.length ? ` (+${i.extras.join(", ")})` : ""} — ${money(i.price * i.qty)}${i.notes ? `\n   _${i.notes}_` : ""}`),
      ``,
      `*Total:* ${money(total)}`,
      `*Pago:* ${payment === "efectivo" ? `Efectivo${cashWith ? ` (con $${cashWith})` : ""}` : "Transferencia"}`,
      ...(notes ? [``, `*Notas:* ${notes}`] : []),
    ];
    return encodeURIComponent(lines.join("\n"));
  };

  const canSend = branch && name && phone && (mode === "recoger" || (address && colonia));
  const waHref = branch ? `https://wa.me/52${branch.phone}?text=${buildMessage()}` : "#";

  useEffect(() => {
    const saved = loadCustomerData();
    if (!saved) return;
    setName(saved.name ?? "");
    setPhone(saved.phone ?? "");
    setMode(saved.mode ?? "domicilio");
    setAddress(saved.address ?? "");
    setColonia(saved.colonia ?? "");
    setReference(saved.reference ?? "");
  }, []);

  const handleSend = async () => {
    if (!branch || !canSend || sending) return;
    setSending(true);
    setSendStatus("Preparando WhatsApp...");
    const popup = window.open("", "_blank");
    try {
      const result = await submitOrder({
        branch,
        items,
        total,
        customer: { name, phone, mode, address, colonia, reference },
        payment: { method: payment, cashWith: payment === "efectivo" ? cashWith : undefined },
        notes,
      });
      setSendStatus(result.failures ? "Pedido listo con respaldo local." : "Pedido guardado.");
      if (popup) popup.location.href = result.whatsappUrl;
      else window.location.href = result.whatsappUrl;
    } catch {
      const fallback = `https://wa.me/52${branch.phone}?text=${encodeURIComponent(`Nuevo pedido Danna's\nCliente: ${name}\nTel: ${phone}\nTotal: ${money(total)}`)}`;
      if (popup) popup.location.href = fallback;
      else window.location.href = fallback;
    } finally {
      setSending(false);
    }
  };

  return (
    <ModalShell onClose={onClose}>
      <div className="p-4 border-b border-border bg-brand-black text-white flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Paso final</div>
          <h3 className="font-display text-2xl">DATOS DE ENTREGA</h3>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 grid place-items-center"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-4 space-y-4 max-h-[65vh] overflow-y-auto">
        <div className="grid gap-3">
          <Field label="Nombre"><input value={name} onChange={e => setName(e.target.value)} className="input-brand" placeholder="Tu nombre" /></Field>
          <Field label="Teléfono"><input value={phone} onChange={e => setPhone(e.target.value)} className="input-brand" placeholder="644 000 0000" /></Field>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Tipo de entrega</div>
          <div className="grid grid-cols-2 gap-2">
            {(["domicilio", "recoger"] as const).map(m => (
              <button key={m} onClick={() => setMode(m)} className={`py-3 rounded-xl border-2 font-bold text-sm ${mode === m ? "border-brand-red bg-red-50 text-brand-red" : "border-border"}`}>
                {m === "domicilio" ? "A domicilio" : "Pasar a recoger"}
              </button>
            ))}
          </div>
        </div>
        {mode === "domicilio" && (
          <div className="grid gap-3">
            <Field label="Dirección"><input value={address} onChange={e => setAddress(e.target.value)} className="input-brand" placeholder="Calle y número" /></Field>
            <div className="grid gap-3">
              <Field label="Colonia"><input value={colonia} onChange={e => setColonia(e.target.value)} className="input-brand" /></Field>
              <Field label="Referencia"><input value={reference} onChange={e => setReference(e.target.value)} className="input-brand" placeholder="Casa azul, portón..." /></Field>
            </div>
          </div>
        )}
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Sucursal seleccionada</div>
          <div className="flex items-center gap-2 px-4 py-3 rounded-xl border border-border bg-muted">
            <Store className="w-4 h-4 text-brand-red" />
            <span className="font-bold">{branch?.name ?? "—"}</span>
          </div>
        </div>
        <div>
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Método de pago</div>
          <div className="grid grid-cols-2 gap-2">
            {(["efectivo", "transferencia"] as const).map(p => (
              <button key={p} onClick={() => setPayment(p)} className={`py-3 rounded-xl border-2 font-bold text-sm capitalize ${payment === p ? "border-brand-red bg-red-50 text-brand-red" : "border-border"}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
        {payment === "efectivo" && (
          <Field label="¿Con cuánto pagarás?"><input value={cashWith} onChange={e => setCashWith(e.target.value)} className="input-brand" placeholder="$500" /></Field>
        )}
        <Field label="Notas del pedido">
          <textarea value={notes} onChange={e => setNotes(e.target.value)} className="input-brand min-h-[60px]" placeholder="Alergias, instrucciones..." />
        </Field>
      </div>
      <div className="border-t border-border p-4 bg-white flex items-center gap-3">
        <div className="text-sm">
          <div className="text-muted-foreground text-xs uppercase tracking-widest">Total</div>
          <div className="font-extrabold text-brand-red text-lg">{money(total)}</div>
        </div>
        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend || sending}
          className={`flex-1 rounded-full py-3.5 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 text-white transition ${canSend ? "bg-[#25D366] hover:brightness-105" : "bg-muted-foreground/40 cursor-not-allowed"}`}
        >
          <Send className="w-4 h-4" /> {sending ? "Abriendo..." : "Enviar por WhatsApp"}
        </button>
      </div>
      {sendStatus && <p className="px-4 pb-4 text-center text-[11px] uppercase tracking-widest text-muted-foreground">{sendStatus}</p>}
      <style>{`.input-brand{width:100%;border-radius:0.75rem;border:1.5px solid #d1d5db;background:#f9fafb;padding:0.75rem 0.9rem;font-size:0.9rem;color:#111827;}
      .input-brand::placeholder{color:#9ca3af;}
      .input-brand:hover{border-color:#9ca3af;}
      .input-brand:focus{outline:none;border-color:var(--brand-red);background:#fff;box-shadow:0 0 0 3px rgba(214,0,0,0.15);}`}</style>
    </ModalShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs uppercase tracking-widest text-muted-foreground mb-1.5 font-bold">{label}</div>
      {children}
    </label>
  );
}

/* ---------- Branches ---------- */
function Branches({ activeId, onPick }: { activeId: string | null; onPick: (id: string) => void }) {
  return (
    <section className="px-4 py-6">
      <div className="mb-5">
        <div className="text-xs uppercase tracking-[0.25em] text-brand-red font-bold">Encuéntranos</div>
        <h2 className="text-3xl sm:text-4xl font-display">NUESTRAS SUCURSALES</h2>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {BRANCHES.map(b => {
          const active = b.id === activeId;
          return (
            <div key={b.id} className={`rounded-2xl border-2 p-5 transition ${active ? "border-brand-red bg-red-50 shadow-brand" : "border-border bg-white card-lift"}`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[10px] uppercase tracking-widest text-brand-red font-bold">Danna's</div>
                  <h3 className="font-display text-2xl leading-tight">{b.name.replace("Sucursal ", "").toUpperCase()}</h3>
                </div>
                {active && <span className="text-[10px] font-bold uppercase tracking-widest bg-brand-red text-white rounded-full px-2 py-1">Activa</span>}
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand-red" /> {formatPhone(b.phone)}</div>
                <div className="flex items-start gap-2 text-muted-foreground"><MapPin className="w-4 h-4 text-brand-red mt-0.5" /> {b.address}</div>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => onPick(b.id)} className={`flex-1 rounded-full py-2.5 font-bold text-sm ${active ? "bg-brand-black text-white" : "btn-brand btn-brand-hover text-white"}`}>
                  {active ? "Sucursal actual" : "Elegir"}
                </button>
                <a href={`https://wa.me/52${b.phone}`} className="w-11 h-11 rounded-full bg-[#25D366] text-white grid place-items-center shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- Find us / map ---------- */
function FindUs({ branch }: { branch: { name: string; phone: string; address: string } | null }) {
  const query = encodeURIComponent(`${branch?.name ?? "Danna's Comida China"} ${branch?.address ?? ""}`);
  const mapSrc = `https://www.google.com/maps?q=${query}&output=embed`;
  return (
    <section className="px-4 py-6">
      <div className="mb-5">
        <div className="text-xs uppercase tracking-[0.25em] text-brand-red font-bold">Cómo llegar</div>
        <h2 className="text-3xl sm:text-4xl font-display">ENCUÉNTRANOS</h2>
      </div>
      <div className="rounded-2xl overflow-hidden border border-border grid grid-cols-1">
        <div className="p-6 bg-brand-black text-white flex flex-col justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-brand-gold">Sucursal actual</div>
            <div className="font-display text-2xl mt-1">{branch?.name ?? "Selecciona una sucursal"}</div>
            <div className="mt-4 text-sm space-y-2 opacity-90">
              <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand-gold" />{branch ? formatPhone(branch.phone) : "—"}</div>
              <div className="flex items-start gap-2"><MapPin className="w-4 h-4 text-brand-gold mt-0.5" />{branch?.address ?? "—"}</div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`https://www.google.com/maps?q=${query}`} target="_blank" className="btn-brand btn-brand-hover text-white rounded-full px-4 py-2.5 text-sm font-bold">Cómo llegar</a>
            {branch && (
              <a href={`https://wa.me/52${branch.phone}`} className="bg-[#25D366] rounded-full px-4 py-2.5 text-sm font-bold inline-flex items-center gap-2">
                <WhatsAppIcon className="w-4 h-4" /> WhatsApp
              </a>
            )}
          </div>
        </div>
        <div className="min-h-[280px] bg-muted">
          <iframe title="mapa" src={mapSrc} className="w-full h-full min-h-[280px] border-0" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

/* ---------- Account section (inline preview) ---------- */
function Account({ onOpen }: { onOpen: () => void }) {
  return (
    <section className="px-4 py-6">
      <div className="rounded-2xl border border-border p-6 grid grid-cols-1 gap-6 items-center bg-gradient-to-br from-white to-red-50/40">
        <div>
          <div className="text-xs uppercase tracking-[0.25em] text-brand-red font-bold">Mi cuenta</div>
          <h2 className="text-3xl font-display mt-1">HISTORIAL Y PUNTOS</h2>
          <p className="text-sm text-muted-foreground mt-2 max-w-md">
            Inicia sesión para ver tu historial de pedidos, tus puntos acumulados y repetir tus favoritos con un toque.
          </p>
          <button onClick={onOpen} className="mt-4 btn-brand btn-brand-hover text-white rounded-full px-5 py-3 font-bold text-sm">
            Iniciar sesión / Registrarme
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-brand-black text-white p-4">
            <div className="text-[10px] uppercase tracking-widest text-brand-gold">Puntos</div>
            <div className="font-display text-4xl mt-1">0</div>
            <div className="text-xs opacity-70 mt-1">Acumula 1pt por cada $10</div>
          </div>
          <div className="rounded-2xl bg-white border border-border p-4">
            <div className="text-[10px] uppercase tracking-widest text-brand-red">Pedidos</div>
            <div className="font-display text-4xl mt-1">0</div>
            <div className="text-xs text-muted-foreground mt-1">Aún no tienes pedidos</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AccountModal({ onClose }: { onClose: () => void }) {
  const [profile, setProfile] = useState(loadCustomerData());
  const [history, setHistory] = useState(loadLocalOrders());

  useEffect(() => {
    setProfile(loadCustomerData());
    setHistory(loadLocalOrders());
  }, []);

  const points = getLocalPointsBalance(profile?.phone);

  return (
    <ModalShell onClose={onClose}>
      <div className="p-4 border-b border-border bg-brand-black text-white flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Danna's</div>
          <h3 className="font-display text-2xl">MI CUENTA</h3>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 grid place-items-center"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-5 space-y-4">
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-full bg-red-50 grid place-items-center mx-auto">
            <User className="w-8 h-8 text-brand-red" />
          </div>
          <h4 className="font-bold mt-3">Aún no has iniciado sesión</h4>
          <p className="text-sm text-muted-foreground">Guarda tu historial y acumula puntos.</p>
        </div>
        <input placeholder="Correo o teléfono" className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
        <input placeholder="Contraseña" type="password" className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
        <button className="w-full btn-brand btn-brand-hover text-white rounded-full py-3 font-bold text-sm uppercase tracking-widest">
          Iniciar sesión
        </button>
        <button className="w-full rounded-full py-3 font-bold text-sm border border-border">
          Crear cuenta nueva
        </button>
        <div className="pt-4 border-t border-border">
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1"><Clock className="w-3 h-3" /> Historial reciente</div>
          <div className="max-h-40 overflow-y-auto rounded-xl border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
            Sin pedidos aún. Cuando hagas tu primer pedido aparecerá aquí.
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

function AccountModalFunctional({ onClose }: { onClose: () => void }) {
  const [profile, setProfile] = useState(loadCustomerData());
  const [history, setHistory] = useState(loadLocalOrders());

  useEffect(() => {
    setProfile(loadCustomerData());
    setHistory(loadLocalOrders());
  }, []);

  const points = getLocalPointsBalance(profile?.phone);

  return (
    <ModalShell onClose={onClose}>
      <div className="p-4 border-b border-border bg-brand-black text-white flex items-center justify-between">
        <div>
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Danna's</div>
          <h3 className="font-display text-2xl">MI CUENTA</h3>
        </div>
        <button onClick={onClose} className="w-9 h-9 rounded-full bg-white/10 grid place-items-center"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-5 space-y-4">
        <div className="text-center py-6">
          <div className="w-16 h-16 rounded-full bg-red-50 grid place-items-center mx-auto">
            <User className="w-8 h-8 text-brand-red" />
          </div>
          <h4 className="font-bold mt-3">{profile?.name || "Aun no has iniciado sesion"}</h4>
          <p className="text-sm text-muted-foreground">
            {profile?.phone ? `${profile.phone} · ${points} puntos disponibles` : "Guarda tu historial y acumula puntos."}
          </p>
        </div>
        <input value={profile?.phone ?? ""} readOnly placeholder="Telefono" className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
        <input value={profile?.name ?? ""} readOnly placeholder="Nombre" className="w-full rounded-xl border border-border px-4 py-3 text-sm" />
        <button className="w-full btn-brand btn-brand-hover text-white rounded-full py-3 font-bold text-sm uppercase tracking-widest">
          Consultar historial
        </button>
        <button className="w-full rounded-full py-3 font-bold text-sm border border-border">
          Minimo para canjear: 35 puntos
        </button>
        <div className="pt-4 border-t border-border">
          <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1"><Clock className="w-3 h-3" /> Historial reciente</div>
          <div className="max-h-48 overflow-y-auto rounded-xl border border-dashed border-border p-3 text-sm text-muted-foreground space-y-2">
            {history.length === 0 ? (
              <div className="p-4 text-center">Sin pedidos aun. Cuando hagas tu primer pedido aparecera aqui.</div>
            ) : history.map((order) => (
              <a key={order.id} href={`/track?id=${encodeURIComponent(order.id)}`} className="block rounded-xl border border-border bg-white p-3 text-left hover:bg-muted">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-bold text-brand-black">{order.folio}</span>
                  <span className="font-bold text-brand-red">{money(order.total)}</span>
                </div>
                <div className="text-xs mt-1">{order.branch.name} · {order.status}</div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

/* ---------- Branch picker ---------- */
function BranchPicker({ activeId, onClose, onPick }: {
  activeId: string | null; onClose: () => void; onPick: (id: string) => void;
}) {
  return (
    <ModalShell onClose={onClose} dismissible={!!activeId}>
      <div className="p-6 bg-oriental-pattern text-white relative text-center">
        <div className="absolute inset-0 bg-oriental-dark opacity-70 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-black via-brand-red/70 to-brand-black" />
        <div className="relative">
          <div className="mx-auto w-24 h-24 rounded-full bg-white/5 ring-4 ring-brand-gold/60 grid place-items-center shadow-2xl mb-3">
            <img src={logo} alt="Danna's" className="w-20 h-20 object-contain drop-shadow-xl" />
          </div>
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Bienvenido</div>
          <h3 className="font-display text-2xl leading-tight">SELECCIONA TU SUCURSAL</h3>
          <p className="text-xs opacity-90 mt-1">Elige tu sucursal para empezar tu pedido.</p>
        </div>
        {activeId && (
          <button onClick={onClose} className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/15 grid place-items-center z-10"><X className="w-4 h-4" /></button>
        )}
      </div>
      <div className="p-4 space-y-2">
        {BRANCHES.map(b => {
          const active = b.id === activeId;
          return (
            <button
              key={b.id}
              onClick={() => onPick(b.id)}
              className={`w-full text-left rounded-xl border-2 px-4 py-3 flex items-center gap-3 transition ${active ? "border-brand-red bg-red-50" : "border-border hover:border-brand-red/60"}`}
            >
              <div className={`w-9 h-9 rounded-full grid place-items-center shrink-0 ${active ? "bg-brand-red text-white" : "bg-neutral-100 text-brand-red"}`}>
                <Store className="w-4 h-4" />
              </div>
              <span className="flex-1 font-display text-base leading-tight">
                {b.name.replace("Sucursal ", "").toUpperCase()}
              </span>
              <ChevronRight className="w-4 h-4 text-brand-red shrink-0" />
            </button>
          );
        })}
        <p className="text-[11px] text-muted-foreground text-center pt-2">
          Podrás ver el teléfono y mapa de tu sucursal más abajo.
        </p>
      </div>


    </ModalShell>
  );
}

/* ---------- Footer ---------- */
function Footer() {
  return (
    <footer className="mt-10 bg-brand-black text-white">
      <div className="px-4 py-6 grid grid-cols-2 gap-8">
        <div>
          <div className="flex items-center gap-3">
            <img src={logo} alt="Danna's" className="w-14 h-14 rounded-full ring-2 ring-brand-red" />
            <div>
              <div className="font-display text-xl">DANNA'S</div>
              <div className="text-[10px] uppercase tracking-widest text-brand-gold">Comida China</div>
            </div>
          </div>
          <p className="mt-4 text-sm text-white/70">Sabor oriental, rápido y delicioso. Hecho con ingredientes frescos todos los días.</p>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-widest text-brand-gold font-bold mb-3">Sucursales</div>
          <ul className="space-y-2 text-sm">
            {BRANCHES.map(b => (
              <li key={b.id} className="flex justify-between gap-3">
                <span className="text-white/80">{b.name.replace("Sucursal ", "")}</span>
                <a href={`tel:${b.phone}`} className="text-white/60 hover:text-white">{formatPhone(b.phone)}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-widest text-brand-gold font-bold mb-3">Horario</div>
          <ul className="space-y-1 text-sm text-white/70">
            <li>Lun–Jue · 1:00 pm – 10:00 pm</li>
            <li>Vie–Sáb · 1:00 pm – 11:00 pm</li>
            <li>Dom · 1:00 pm – 9:00 pm</li>
          </ul>
        </div>
        <div>
          <div className="text-[11px] uppercase tracking-widest text-brand-gold font-bold mb-3">Contacto</div>
          <a href={`https://wa.me/52${BRANCHES[0].phone}`} className="inline-flex items-center gap-2 bg-[#25D366] text-white rounded-full px-4 py-2.5 text-sm font-bold">
            <WhatsAppIcon className="w-4 h-4" /> Escríbenos
          </a>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/60">
          <span>© {new Date().getFullYear()} Danna's Comida China · Todos los derechos reservados.</span>
          <span className="tracking-[0.3em] font-bold text-white/80">POWERED BY CLICKSON</span>
        </div>
      </div>
    </footer>
  );
}

/* ---------- Shared modal shell ---------- */
function ModalShell({ children, onClose, side = "center", dismissible = true }: {
  children: React.ReactNode; onClose: () => void; side?: "center" | "right"; dismissible?: boolean;
}) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  const isRight = side === "right";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={dismissible ? onClose : undefined}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200"
      />
      <div
        className={`relative bg-white w-full ${isRight ? "sm:max-w-md" : "sm:max-w-lg"} max-w-[92vw] rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col animate-in zoom-in-95 fade-in duration-200`}
      >
        {children}
      </div>
    </div>
  );
}

/* ---------- WhatsApp icon ---------- */
function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.5 14.4c-.3-.15-1.8-.9-2.1-1s-.5-.15-.7.15-.8 1-1 1.2-.4.2-.7.05a8.4 8.4 0 0 1-2.5-1.6 9.3 9.3 0 0 1-1.7-2.1c-.2-.3 0-.5.15-.65s.3-.35.45-.55a2 2 0 0 0 .3-.5.55.55 0 0 0 0-.5c-.05-.15-.7-1.65-.95-2.25s-.5-.5-.7-.5H7.5a1.1 1.1 0 0 0-.85.4A3.4 3.4 0 0 0 5.5 8.8c0 1.5 1.1 3 1.25 3.2s2.2 3.4 5.3 4.75c.75.3 1.3.5 1.75.65a4.3 4.3 0 0 0 1.95.15 3.2 3.2 0 0 0 2.1-1.5 2.6 2.6 0 0 0 .2-1.5c-.05-.1-.25-.15-.55-.3zM12 2A10 10 0 0 0 3.4 17.15L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.15a8.15 8.15 0 0 1-4.15-1.15l-.3-.2-3 .8.8-2.9-.2-.3A8.15 8.15 0 1 1 12 20.15z"/>
    </svg>
  );
}

/* ---------- Instagram icon ---------- */
function InstagramIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
    </svg>
  );
}

/* ---------- COMBO BUILDER (Exprés) ---------- */
function ComboBuilder({ category, onBack, onAdd }: {
  category: Category;
  onBack: () => void;
  onAdd: (item: CartItem) => void;
}) {
  const [tier, setTier] = useState<ComboTier | null>(null);
  const [guarnicion, setGuarnicion] = useState<string | null>(null);
  const [guisos, setGuisos] = useState<string[]>([]);
  const [rollo, setRollo] = useState<string | null>(null);
  const [extras, setExtras] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState("");

  const toggleGuiso = (g: string) => {
    if (!tier) return;
    setGuisos(prev => {
      if (prev.includes(g)) return prev.filter(x => x !== g);
      if (prev.length >= tier.guisos) return prev;
      return [...prev, g];
    });
  };

  const extrasTotal = COMBO_EXTRAS.reduce((s, e) => s + (extras[e.label] ? e.price : 0), 0);
  const total = (tier?.price ?? 0) + extrasTotal;

  const needsRollo = !!tier && tier.rollos > 0;
  const canAdd =
    tier &&
    guarnicion &&
    guisos.length === tier.guisos &&
    (!needsRollo || rollo);

  const handleAdd = () => {
    if (!tier || !guarnicion) return;
    const chosenExtras = COMBO_EXTRAS.filter(e => extras[e.label]).map(e => e.label);
    const parts = [
      `Guarnición: ${guarnicion}`,
      `Guisos: ${guisos.join(", ")}`,
      needsRollo && rollo ? `Rollo: ${rollo}` : null,
    ].filter(Boolean) as string[];
    const key = `express::${tier.id}::${guarnicion}::${guisos.join("|")}::${rollo ?? ""}::${chosenExtras.join("|")}::${notes}`;
    onAdd({
      key,
      productId: `express-${tier.id}`,
      name: `${tier.name} — ${parts.join(" · ")}`,
      price: total,
      qty: 1,
      variant: tier.name,
      extras: chosenExtras,
      notes: notes || undefined,
    });
  };

  return (
    <section id="productos" className="px-4 py-6">
      <button onClick={onBack} className="inline-flex items-center gap-2 text-sm font-bold text-brand-red mb-4 hover:underline">
        <ArrowLeft className="w-4 h-4" /> Volver a categorías
      </button>

      {/* Header */}
      <div className="relative rounded-3xl overflow-hidden mb-5 h-32">
        <img src={category.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-red/90 via-brand-red/70 to-black/70" />
        <div className="relative p-4 h-full flex flex-col justify-end text-white">
          <div className="text-[10px] uppercase tracking-[0.25em] text-brand-gold font-bold">Estación Exprés</div>
          <h2 className="font-display text-3xl leading-none">ARMA TU COMBO</h2>
          <div className="text-[11px] uppercase tracking-widest opacity-90 mt-1">4 pasos · pedido rápido</div>
        </div>
      </div>

      {/* Step 1: Combo */}
      <StepBlock n={1} title="Elige tu combo" done={!!tier}>
        <div className="grid gap-2">
          {COMBO_TIERS.map(t => (
            <button
              key={t.id}
              onClick={() => {
                setTier(t);
                setGuisos(prev => prev.slice(0, t.guisos));
                if (t.rollos === 0) setRollo(null);
              }}
              className={`text-left p-4 rounded-2xl border-2 transition ${tier?.id === t.id ? "border-brand-red bg-red-50" : "border-border bg-white"}`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-xl leading-none">{t.name.toUpperCase()}</div>
                  <div className="text-xs text-muted-foreground mt-1">{t.description}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-extrabold text-brand-red text-lg">{money(t.price)}</div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </StepBlock>

      {/* Step 2: Guarnición */}
      {tier && (
        <StepBlock n={2} title="Elige tu guarnición" done={!!guarnicion}>
          <div className="grid grid-cols-1 gap-2">
            {COMBO_GUARNICIONES.map(g => (
              <ChoiceRow key={g} label={g} selected={guarnicion === g} onClick={() => setGuarnicion(g)} />
            ))}
          </div>
        </StepBlock>
      )}

      {/* Step 3: Guisos */}
      {tier && (
        <StepBlock
          n={3}
          title={`Elige tus guisos (${guisos.length}/${tier.guisos})`}
          done={guisos.length === tier.guisos}
        >
          <div className="grid grid-cols-1 gap-2">
            {COMBO_GUISOS.map(g => {
              const on = guisos.includes(g);
              const disabled = !on && guisos.length >= tier.guisos;
              return (
                <ChoiceRow
                  key={g}
                  label={g}
                  selected={on}
                  disabled={disabled}
                  multi
                  onClick={() => toggleGuiso(g)}
                />
              );
            })}
          </div>
        </StepBlock>
      )}

      {/* Step 4: Rollo (solo Combo #3) */}
      {tier && needsRollo && (
        <StepBlock n={4} title="Elige tu rollo" done={!!rollo}>
          <div className="grid grid-cols-1 gap-2">
            {COMBO_ROLLOS.map(r => (
              <ChoiceRow key={r} label={r} selected={rollo === r} onClick={() => setRollo(r)} />
            ))}
          </div>
        </StepBlock>
      )}

      {/* Step 5: Extras */}
      {tier && (
        <StepBlock n={needsRollo ? 5 : 4} title="Extras opcionales" done>
          <div className="grid grid-cols-1 gap-2">
            {COMBO_EXTRAS.map(e => (
              <label
                key={e.label}
                className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-pointer transition ${extras[e.label] ? "border-brand-red bg-red-50" : "border-border bg-white"}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <input
                    type="checkbox"
                    checked={!!extras[e.label]}
                    onChange={(ev) => setExtras(p => ({ ...p, [e.label]: ev.target.checked }))}
                    className="accent-brand-red w-4 h-4 shrink-0"
                  />
                  <span className="text-sm truncate">{e.label}</span>
                </span>
                <span className="text-brand-red font-bold text-sm shrink-0">+{money(e.price)}</span>
              </label>
            ))}
          </div>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Notas (sin cebolla, extra picante...)"
            className="mt-3 w-full rounded-xl border border-border p-3 text-sm min-h-[60px] focus:outline-none focus:border-brand-red"
          />
        </StepBlock>
      )}

      {/* Resumen + Botón */}
      {tier && (
        <div className="mt-4 rounded-2xl bg-brand-black text-white p-4">
          <div className="text-[10px] uppercase tracking-widest text-brand-gold font-bold mb-2">Tu combo</div>
          <div className="text-sm space-y-1">
            <div className="flex justify-between"><span className="opacity-80">{tier.name}</span><span className="font-bold">{money(tier.price)}</span></div>
            {guarnicion && <div className="opacity-80">Guarnición: <b className="text-white">{guarnicion}</b></div>}
            {guisos.length > 0 && <div className="opacity-80">Guisos: <b className="text-white">{guisos.join(", ")}</b></div>}
            {needsRollo && rollo && <div className="opacity-80">Rollo: <b className="text-white">{rollo}</b></div>}
            {extrasTotal > 0 && <div className="flex justify-between pt-1"><span className="opacity-80">Extras</span><span className="font-bold">+{money(extrasTotal)}</span></div>}
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/10">
            <span className="text-[11px] uppercase tracking-widest opacity-70">Total</span>
            <span className="font-display text-2xl text-brand-gold">{money(total)}</span>
          </div>
        </div>
      )}

      <button
        onClick={handleAdd}
        disabled={!canAdd}
        className={`w-full mt-4 rounded-full py-4 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 transition ${canAdd ? "bg-brand-red text-white shadow-brand hover:brightness-105" : "bg-muted text-muted-foreground cursor-not-allowed"}`}
      >
        <Plus className="w-4 h-4" /> Agregar combo a mi pedido
      </button>
    </section>
  );
}

function StepBlock({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <div className="flex items-center gap-2 mb-2">
        <span className={`w-7 h-7 rounded-full grid place-items-center text-[11px] font-extrabold ${done ? "bg-brand-red text-white" : "bg-muted text-brand-black border border-border"}`}>
          {n}
        </span>
        <h3 className="font-display text-lg uppercase tracking-wide leading-none">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function ChoiceRow({ label, selected, disabled, multi, onClick }: {
  label: string; selected: boolean; disabled?: boolean; multi?: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-between px-4 py-3 rounded-xl border-2 text-left transition ${
        selected ? "border-brand-red bg-red-50" :
        disabled ? "border-border bg-muted opacity-50 cursor-not-allowed" :
        "border-border bg-white hover:border-brand-red/50"
      }`}
    >
      <span className="font-medium text-sm">{label}</span>
      <span className={`w-5 h-5 rounded-${multi ? "md" : "full"} border-2 grid place-items-center shrink-0 ${selected ? "bg-brand-red border-brand-red" : "border-border"}`}>
        {selected && (multi ? "✓" : <span className="w-2 h-2 rounded-full bg-white block" />)}
      </span>
    </button>
  );
}

/* ---------- Inline Delivery Section (Datos + Tu pedido) ---------- */
function DeliverySection({ branch, items, total, onQty, onClear }: {
  branch: Branch | null;
  items: CartItem[]; total: number;
  onQty: (key: string, delta: number) => void;
  onClear: () => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [mode, setMode] = useState<"recoger" | "domicilio">("recoger");
  const [address, setAddress] = useState("");
  const [colonia, setColonia] = useState("");
  const [reference, setReference] = useState("");
  const [payment, setPayment] = useState<"efectivo" | "transferencia">("efectivo");
  const [cashWith, setCashWith] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState("");

  const buildMessage = () => {
    const lines = [
      `*Nuevo pedido — Danna's Comida China*`,
      `Sucursal: ${branch?.name ?? "-"}`,
      ``,
      `*Cliente:* ${name || "-"}`,
      `*Tel:* ${phone || "-"}`,
      `*Entrega:* ${mode === "domicilio" ? "A domicilio" : "Pasar a recoger"}`,
      ...(mode === "domicilio" ? [`*Dirección:* ${address}`, `*Colonia:* ${colonia}`, `*Ref:* ${reference}`] : []),
      ``,
      `*Productos:*`,
      ...items.map(i => `• ${i.qty} × ${i.name}${i.extras?.length ? ` (+${i.extras.join(", ")})` : ""} — ${money(i.price * i.qty)}${i.notes ? `\n   _${i.notes}_` : ""}`),
      ``,
      `*Total:* ${money(total)}`,
      `*Pago:* ${payment === "efectivo" ? `Efectivo${cashWith ? ` (con $${cashWith})` : ""}` : "Transferencia"}`,
      ...(notes ? [``, `*Notas:* ${notes}`] : []),
    ];
    return encodeURIComponent(lines.join("\n"));
  };

  const canSend = !!branch && !!name && !!phone && items.length > 0 && (mode === "recoger" || (!!address && !!colonia));
  const waHref = branch ? `https://wa.me/52${branch.phone}?text=${buildMessage()}` : "#";

  useEffect(() => {
    const saved = loadCustomerData();
    if (!saved) return;
    setName(saved.name ?? "");
    setPhone(saved.phone ?? "");
    setMode(saved.mode ?? "recoger");
    setAddress(saved.address ?? "");
    setColonia(saved.colonia ?? "");
    setReference(saved.reference ?? "");
  }, []);

  const handleSend = async () => {
    if (!branch || !canSend || sending) return;
    setSending(true);
    setSendStatus("Preparando WhatsApp...");
    const popup = window.open("", "_blank");
    try {
      const result = await submitOrder({
        branch,
        items,
        total,
        customer: { name, phone, mode, address, colonia, reference },
        payment: { method: payment, cashWith: payment === "efectivo" ? cashWith : undefined },
        notes,
      });
      setSendStatus(result.failures ? "Pedido listo con respaldo local." : "Pedido guardado.");
      if (popup) popup.location.href = result.whatsappUrl;
      else window.location.href = result.whatsappUrl;
    } catch {
      const fallback = `https://wa.me/52${branch.phone}?text=${encodeURIComponent(`Nuevo pedido Danna's\nCliente: ${name}\nTel: ${phone}\nTotal: ${money(total)}`)}`;
      if (popup) popup.location.href = fallback;
      else window.location.href = fallback;
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="pedido" className="px-4 py-8 space-y-4">
      {/* DATOS DE ENTREGA */}
      <div className="rounded-3xl bg-white border border-border shadow-brand p-5">
        <div className="flex items-center gap-3 mb-1">
          <span className="w-9 h-9 rounded-full bg-brand-red text-white grid place-items-center shrink-0">
            <MapPin className="w-4 h-4" />
          </span>
          <h3 className="font-display text-2xl leading-none">DATOS DE ENTREGA</h3>
        </div>
        <p className="text-xs text-muted-foreground mb-4 ml-12">Completa tus datos para el pedido</p>

        <div className="space-y-3">
          <Field label="Nombre completo">
            <input value={name} onChange={e => setName(e.target.value)} maxLength={80} className="input-brand" placeholder="Tu nombre" />
          </Field>
          <Field label="Teléfono">
            <input value={phone} onChange={e => setPhone(e.target.value)} maxLength={15} inputMode="tel" className="input-brand" placeholder="644 000 0000" />
          </Field>

          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Entrega</div>
            <div className="grid grid-cols-2 gap-2">
              {(["recoger", "domicilio"] as const).map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`py-3 rounded-full text-xs font-extrabold uppercase tracking-widest inline-flex items-center justify-center gap-2 border-2 transition ${
                    mode === m ? "bg-brand-red text-white border-brand-red" : "bg-white text-brand-black border-border"
                  }`}
                >
                  {m === "recoger" ? <Store className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                  {m === "recoger" ? "Recoger" : "Domicilio"}
                </button>
              ))}
            </div>
          </div>

          {mode === "domicilio" && (
            <div className="space-y-3">
              <Field label="Dirección"><input value={address} onChange={e => setAddress(e.target.value)} maxLength={120} className="input-brand" placeholder="Calle y número" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Colonia"><input value={colonia} onChange={e => setColonia(e.target.value)} maxLength={60} className="input-brand" /></Field>
                <Field label="Referencia"><input value={reference} onChange={e => setReference(e.target.value)} maxLength={80} className="input-brand" placeholder="Portón, color..." /></Field>
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground mb-1.5">Método de pago</div>
            <div className="grid grid-cols-2 gap-2">
              {(["efectivo", "transferencia"] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setPayment(p)}
                  className={`py-3 rounded-full text-xs font-extrabold uppercase tracking-widest inline-flex items-center justify-center gap-2 border-2 transition ${
                    payment === p ? "bg-brand-black text-white border-brand-black" : "bg-white text-brand-black border-border"
                  }`}
                >
                  <Wallet className="w-4 h-4" /> {p}
                </button>
              ))}
            </div>
          </div>

          {payment === "efectivo" && (
            <Field label="¿Con cuánto pagarás?">
              <input value={cashWith} onChange={e => setCashWith(e.target.value)} maxLength={6} inputMode="numeric" className="input-brand" placeholder="$500" />
            </Field>
          )}

          <Field label="Notas">
            <textarea value={notes} onChange={e => setNotes(e.target.value)} maxLength={300} className="input-brand min-h-[70px]" placeholder="Alguna indicación especial" />
          </Field>
        </div>
      </div>

      {/* TU PEDIDO */}
      <div className="rounded-3xl bg-brand-black text-white p-5 shadow-brand">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-brand-red text-white grid place-items-center shrink-0">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <h3 className="font-display text-2xl leading-none">TU PEDIDO</h3>
          </div>
          {items.length > 0 && (
            <button onClick={onClear} className="text-[11px] uppercase tracking-widest text-white/60 hover:text-white inline-flex items-center gap-1">
              <Trash2 className="w-3.5 h-3.5" /> Vaciar
            </button>
          )}
        </div>
        <p className="text-xs text-white/60 mb-4 ml-12">Resumen actual</p>

        {items.length === 0 ? (
          <div className="text-center py-10">
            <div className="mx-auto w-14 h-14 rounded-full bg-white/10 grid place-items-center mb-3">
              <ShoppingBag className="w-6 h-6 text-white/70" />
            </div>
            <p className="font-bold text-white">Aún no agregas productos.</p>
            <p className="text-xs text-white/60 mt-1">Elige una categoría arriba para comenzar.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {items.map(it => (
              <div key={it.key} className="rounded-xl bg-white/5 border border-white/10 p-3">
                <div className="flex justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-bold text-sm">{it.name}</div>
                    {it.extras && it.extras.length > 0 && (
                      <div className="text-[11px] text-white/60 mt-0.5">+ {it.extras.join(", ")}</div>
                    )}
                    {it.notes && <div className="text-[11px] italic text-white/60 mt-0.5">"{it.notes}"</div>}
                  </div>
                  <div className="font-extrabold text-brand-gold shrink-0">{money(it.price * it.qty)}</div>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-white/20 bg-white/5">
                    <button onClick={() => onQty(it.key, -1)} className="w-8 h-8 grid place-items-center"><Minus className="w-3 h-3" /></button>
                    <span className="w-7 text-center text-sm font-bold">{it.qty}</span>
                    <button onClick={() => onQty(it.key, +1)} className="w-8 h-8 grid place-items-center"><Plus className="w-3 h-3" /></button>
                  </div>
                  <span className="text-[11px] text-white/50">{money(it.price)} c/u</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="border-t border-white/10 mt-5 pt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-white/70">
            <span className="uppercase tracking-widest text-[11px] font-bold">Subtotal</span>
            <span className="font-bold text-white">{money(total)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="uppercase tracking-widest text-[11px] font-bold text-white/70">Total</span>
            <span className="font-display text-3xl text-brand-gold">{money(total)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSend}
          disabled={!canSend || sending}
          className={`mt-4 w-full rounded-full py-4 font-extrabold uppercase tracking-widest text-sm inline-flex items-center justify-center gap-2 transition ${
            canSend ? "bg-[#25D366] text-white hover:brightness-110" : "bg-white/10 text-white/40 cursor-not-allowed border border-white/10"
          }`}
        >
          <WhatsAppIcon className="w-4 h-4" /> {sending ? "Abriendo..." : "Enviar pedido por WhatsApp"}
        </button>
        {sendStatus && (
          <p className="text-[10px] text-center uppercase tracking-widest text-white/40 mt-2">
            {sendStatus}
          </p>
        )}
        <p className="text-[10px] text-center uppercase tracking-widest text-white/40 mt-2">
          Se envía directo al WhatsApp {branch ? `· ${formatPhone(branch.phone)}` : ""}
        </p>
      </div>
    </section>
  );
}
