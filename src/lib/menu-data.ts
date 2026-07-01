import foto1 from "@/assets/FOTO1.png";
import foto2 from "@/assets/FOTO_2.png";
import foto3 from "@/assets/FOTO_3.png";
import foto4 from "@/assets/FOTO_4.png";
import foto5 from "@/assets/FOTO_5.png";
import foto6 from "@/assets/FOTO_6.png";

export const PHOTOS = { foto1, foto2, foto3, foto4, foto5, foto6 };

export type Variant = { label: string; priceDelta?: number; price?: number };
export type Extra = { label: string; price: number };

export type Product = {
  id: string;
  name: string;
  nameEn?: string;
  description?: string;
  price?: number;
  image?: string;
  tags?: ("Picante" | "Especial" | "Favorito" | "Caliente" | "Nuevo")[];
  variants?: Variant[];
  extras?: Extra[];
  variantLabel?: string;
};

export type Category = {
  id: string;
  name: string;
  nameEn: string;
  image: string;
  tagline?: string;
  builder?: "express-combo";
  products: Product[];
};

/* ---------- Combo Exprés (armador) ---------- */
export type ComboTier = {
  id: string;
  name: string;
  price: number;
  description: string;
  guisos: number;
  rollos: number;
};

export const COMBO_TIERS: ComboTier[] = [
  { id: "combo-1", name: "Combo #1", price: 109, description: "Guarnición + 1 guiso", guisos: 1, rollos: 0 },
  { id: "combo-2", name: "Combo #2", price: 139, description: "Guarnición + 2 guisos", guisos: 2, rollos: 0 },
  { id: "combo-3", name: "Combo #3", price: 215, description: "Guarnición + 3 guisos + 1 rollo", guisos: 3, rollos: 1 },
];

export const COMBO_GUARNICIONES = ["Arroz", "Chowmein / Pasta", "Chopsuey"];

export const COMBO_GUISOS = [
  "Pollo a la Naranja",
  "Pollo Borracho",
  "Pollo Capeado",
  "Combinación China",
  "Brócoli con Res",
  "Costilla Picante",
  "Pollo Enchilado",
];

export const COMBO_ROLLOS = [
  "Primavera",
  "Philadelphia",
  "Especial · Philadelphia con Camarón",
];

export const COMBO_EXTRAS: Extra[] = [
  { label: "Chiles Toreados con Soya (3 pzs)", price: 39 },
  { label: "Aderezo Chipotle", price: 25 },
  { label: "Aderezo Anguila", price: 25 },
  { label: "Aderezo Ranch", price: 25 },
  { label: "Aderezo Habanero", price: 25 },
  { label: "Proteína extra Pollo", price: 79 },
  { label: "Proteína extra Res", price: 79 },
  { label: "Proteína extra Camarón", price: 79 },
  { label: "Proteína extra Chorizo Chino", price: 79 },
  { label: "Tostadas Wonton (3 pzs)", price: 39 },
];

const arrozExtras: Extra[] = [
  { label: "Queso crema", price: 20 },
  { label: "Aguacate", price: 20 },
  { label: "Proteína extra Pollo", price: 35 },
  { label: "Proteína extra Res", price: 35 },
  { label: "Proteína extra Camarón", price: 35 },
];

/* ---------- Categorías reales Danna's ---------- */
export const CATEGORIES: Category[] = [
  {
    id: "entradas",
    name: "Entradas",
    nameEn: "Appetizers",
    tagline: "Para abrir apetito",
    image: foto3,
    products: [
      { id: "edamames", name: "Edamames", description: "Frijol de soya al vapor con sal de mar.", price: 80 },
      { id: "edamames-spicy", name: "Edamames Spicy", description: "Salteados con salsa picante de la casa.", price: 95, tags: ["Picante"] },
      { id: "chiles-toreados", name: "Chiles Toreados (3 pzs)", description: "Rellenos de tampico y queso crema, salsa de anguila y ajonjolí.", price: 110, tags: ["Picante"] },
      { id: "dumplings", name: "Dumplings (5 pzs)", description: "Empanadillas rellenas de cerdo y vegetales con salsa ponzu.", price: 120, tags: ["Caliente"] },
      {
        id: "kushiages",
        name: "Kushiages (3 pzs)",
        description: "Brochetas empanizadas con salsa de la casa.",
        variantLabel: "Elige tu relleno",
        variants: [
          { label: "Queso", price: 90 },
          { label: "Plátano con Queso", price: 95 },
          { label: "Camarón con Queso", price: 115 },
        ],
      },
    ],
  },
  {
    id: "saludable",
    name: "Saludable",
    nameEn: "Healthy",
    tagline: "Fresco y ligero",
    image: foto5,
    products: [
      { id: "sunomono", name: "Ensalada Sunomono", description: "Pepino marinado en vinagre de arroz con ajonjolí.", price: 75 },
      { id: "sunomono-especial", name: "Sunomono Especial", description: "Pepino con camarón, pulpo, tampico, queso crema y aguacate.", price: 145, tags: ["Especial"] },
      { id: "kani", name: "Kani Salad", description: "Cangrejo kani, pepino, aguacate, masago y aderezo spicy.", price: 130, tags: ["Picante"] },
      { id: "bowl-teppan-veg", name: "Bowl Teppanyaki Vegetales", description: "Vegetales salteados sobre arroz al vapor, salsa ligera de soya.", price: 140 },
    ],
  },
  {
    id: "kids",
    name: "Kids",
    nameEn: "Kids Menu",
    tagline: "Para los peques",
    image: foto1,
    products: [
      { id: "kids-nuggets", name: "Nuggets + Papas", description: "6 nuggets de pollo con papas a la francesa.", price: 95 },
      { id: "kids-yaki", name: "Yakimeshi Kids", description: "Porción chica de arroz frito con pollo.", price: 85 },
      { id: "kids-roll", name: "Rollito Kids", description: "Rollo suave de queso crema y plátano, sin picante.", price: 90 },
    ],
  },
  {
    id: "platillos",
    name: "Platillos",
    nameEn: "Main Dishes",
    tagline: "Cocina caliente",
    image: foto4,
    products: [
      { id: "tepp-pollo", name: "Teppanyaki de Pollo", description: "Vegetales salteados a la plancha con pollo (200g).", price: 165, tags: ["Caliente"] },
      { id: "tepp-res", name: "Teppanyaki de Res", description: "Vegetales con cubos de res (200g).", price: 185, tags: ["Caliente"] },
      { id: "tepp-mixto", name: "Teppanyaki Mixto", description: "Res, pollo y camarón con vegetales a la plancha.", price: 210, tags: ["Especial", "Favorito"] },
      {
        id: "teriyaki-bowl",
        name: "Teriyaki Bowl",
        description: "Arroz cubierto de proteína en salsa teriyaki y ajonjolí.",
        variantLabel: "Elige tu proteína",
        variants: [
          { label: "Pollo", price: 150 },
          { label: "Res", price: 170 },
          { label: "Camarón", price: 190 },
        ],
      },
      { id: "yakimeshi-mixto", name: "Yakimeshi Mixto", description: "Arroz frito con res, pollo, camarón y vegetales.", price: 135, tags: ["Especial"], extras: arrozExtras },
    ],
  },
  {
    id: "express",
    name: "Exprés",
    nameEn: "Arma tu combo",
    tagline: "Arma tu combo en 4 pasos",
    image: foto2,
    builder: "express-combo",
    products: [],
  },
  {
    id: "paquetes",
    name: "Paquetes",
    nameEn: "Family Packs",
    tagline: "Para compartir",
    image: foto6,
    products: [
      { id: "pack-pareja", name: "Paquete Pareja", description: "2 platillos + 2 bebidas + 1 rollo a elegir.", price: 349, tags: ["Favorito"] },
      { id: "pack-familiar", name: "Paquete Familiar", description: "3 platillos + 4 bebidas + 2 rollos + entrada.", price: 649, tags: ["Especial"] },
      { id: "pack-fiesta", name: "Paquete Fiesta", description: "5 rollos surtidos + entrada + 4 bebidas.", price: 799, tags: ["Especial"] },
    ],
  },
  {
    id: "sushis-clasicos",
    name: "Sushis Clásicos",
    nameEn: "Classic Rolls",
    tagline: "Rollos de la casa",
    image: foto3,
    products: [
      { id: "california", name: "California Roll", description: "Kanikama, aguacate, pepino y queso crema.", price: 145 },
      { id: "philadelphia", name: "Philadelphia Roll", description: "Salmón, queso crema y aguacate.", price: 165, tags: ["Favorito"] },
      { id: "primavera", name: "Primavera Roll", description: "Camarón, aguacate, pepino y ajonjolí.", price: 155 },
      { id: "empanizado", name: "Empanizado Clásico", description: "Kanikama, queso crema y aguacate, empanizado y frito.", price: 160, tags: ["Caliente"] },
    ],
  },
  {
    id: "sushis-especiales",
    name: "Sushis Especiales",
    nameEn: "Signature Rolls",
    tagline: "Nuestra creatividad",
    image: foto6,
    products: [
      { id: "danna-roll", name: "Danna Roll", description: "Camarón tempura, queso crema, cubierto de atún y salsa spicy.", price: 210, tags: ["Especial", "Favorito"] },
      { id: "dragon-roll", name: "Dragon Roll", description: "Camarón tempura por dentro, anguila y aguacate por fuera.", price: 220, tags: ["Especial"] },
      { id: "spicy-tuna", name: "Spicy Tuna Roll", description: "Atún fresco marinado en salsa spicy con pepino y ajonjolí.", price: 195, tags: ["Picante"] },
      { id: "sonora-roll", name: "Sonora Roll", description: "Arrachera, queso crema, aguacate, chile toreado y salsa anguila.", price: 215, tags: ["Especial"] },
    ],
  },
  {
    id: "postres",
    name: "Postres",
    nameEn: "Desserts",
    tagline: "El final dulce",
    image: foto5,
    products: [
      { id: "helado-frito", name: "Helado Frito", description: "Bola de vainilla envuelta en pan, capeada y frita con chocolate.", price: 90, tags: ["Favorito"] },
      { id: "banana-tempura", name: "Banana Tempura", description: "Plátano en tempura con helado de vainilla y cajeta.", price: 85 },
      { id: "cheesecake-matcha", name: "Cheesecake de Matcha", description: "Suave cheesecake con té verde matcha.", price: 95 },
    ],
  },
  {
    id: "bebidas",
    name: "Bebidas",
    nameEn: "Drinks",
    tagline: "Frías y refrescantes",
    image: foto3,
    products: [
      { id: "agua", name: "Agua Embotellada", price: 30 },
      { id: "refresco", name: "Refresco lata 355ml", price: 35 },
      {
        id: "te-helado",
        name: "Té Helado de la Casa",
        price: 40,
        variantLabel: "Elige tu sabor",
        variants: [{ label: "Jazmín" }, { label: "Negro" }],
      },
      { id: "calpico", name: "Calpico Natural", price: 50 },
      {
        id: "calpico-fruta",
        name: "Calpico con Fruta",
        price: 60,
        variantLabel: "Elige tu fruta",
        variants: [{ label: "Fresa" }, { label: "Mango" }],
      },
      { id: "cerveza-nac", name: "Cerveza Nacional", price: 55 },
    ],
  },
];

export type Branch = { id: string; name: string; phone: string; address: string; mapQuery: string };

/* Sucursales reales de Danna's Comida China */
export const BRANCHES: Branch[] = [
  {
    id: "guerrero",
    name: "Sucursal Guerrero",
    phone: "6441805175",
    address: "Calle Vicente Guerrero 601, Centro, 85000 Cd. Obregón, Son.",
    mapQuery: "Danna's Comida China, Vicente Guerrero 601, Centro, 85000 Ciudad Obregón, Sonora",
  },
  {
    id: "kino",
    name: "Sucursal Kino",
    phone: "6444189344",
    address: "Francisco Eusebio Kino 137-Int. A, Privada de la Laguna, 85134 Cd. Obregón, Son.",
    mapQuery: "Francisco Eusebio Kino 137, Privada de la Laguna, 85134 Ciudad Obregón, Sonora",
  },
  {
    id: "casablanca",
    name: "Sucursal Casa Blanca",
    phone: "6441483789",
    address: "Casa Blanca, 85134 Cd. Obregón, Son.",
    mapQuery: "Casa Blanca, 85134 Ciudad Obregón, Sonora",
  },
];


export const CONTACT = {
  phone: "6441141844",
  instagram: "dannasgourmetmx",
  instagramUrl: "https://instagram.com/dannasgourmetmx",
  slogan: "El sabor que se queda contigo",
  restDay: "Descansamos días sábados",
};

export const formatPhone = (p: string) => `${p.slice(0,3)} ${p.slice(3,6)} ${p.slice(6)}`;
