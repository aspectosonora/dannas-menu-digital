import { BRANCHES, CATEGORIES, CONTACT, type Branch } from "@/lib/menu-data";

export type OrderStatus = "Recibido" | "Preparando" | "En camino" | "Entregado" | "Cancelado";

export type CartLine = {
  key: string;
  productId: string;
  name: string;
  price: number;
  qty: number;
  variant?: string;
  extras?: string[];
  notes?: string;
};

export type CustomerData = {
  name: string;
  phone: string;
  mode: "domicilio" | "recoger";
  address?: string;
  colonia?: string;
  reference?: string;
};

export type PaymentData = {
  method: "efectivo" | "transferencia";
  cashWith?: string;
};

export type OrderRecord = {
  id: string;
  folio: string;
  createdAt: string;
  createdAtMillis: number;
  updatedAt: string;
  branch: Branch;
  customer: CustomerData;
  items: CartLine[];
  subtotal: number;
  total: number;
  payment: PaymentData;
  notes?: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  comandaUrl: string;
  trackingUrl: string;
  pointsEarned: number;
};

export type ComandaRecord = {
  id: string;
  folio: string;
  orderId: string;
  order: OrderRecord;
  createdAt: string;
  expiresAt: string;
  expiresAtMillis: number;
};

const CUSTOMER_KEY = "dannas_customer";
const ORDERS_KEY = "dannas_orders";
const POINTS_KEY = "dannas_points_movements";
const ORDER_TTL_DAYS = 7;
const POINTS_TTL_DAYS = 183;
const CHECKOUT_SAVE_TIMEOUT_MS = 1200;

const browser = () => typeof window !== "undefined";

export const money = (n: number) => `$${n.toFixed(0)}`;

const cleanPhone = (phone: string) => phone.replace(/\D/g, "");

const readJson = <T>(key: string, fallback: T): T => {
  if (!browser()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key: string, value: unknown) => {
  if (!browser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Local persistence is best-effort; never block checkout.
  }
};

export const loadCustomerData = () => readJson<Partial<CustomerData> | null>(CUSTOMER_KEY, null);

export const saveCustomerDataLocal = (customer: CustomerData) => {
  writeJson(CUSTOMER_KEY, customer);
};

export const loadLocalOrders = () => readJson<OrderRecord[]>(ORDERS_KEY, []);

export const loadLocalOrder = (id: string) =>
  loadLocalOrders().find((order) => order.id === id || order.folio === id) ?? null;

const saveOrderLocal = (order: OrderRecord) => {
  const orders = loadLocalOrders().filter((item) => item.id !== order.id);
  writeJson(ORDERS_KEY, [order, ...orders].slice(0, 50));
};

const savePointsLocal = (movement: Record<string, unknown>) => {
  const movements = readJson<Record<string, unknown>[]>(POINTS_KEY, []);
  writeJson(POINTS_KEY, [movement, ...movements].slice(0, 100));
};

export const getLocalPointsBalance = (phone?: string) => {
  const normalized = cleanPhone(phone ?? loadCustomerData()?.phone ?? "");
  const now = Date.now();
  return readJson<Array<{ customerId?: string; points?: number; expiresAtMillis?: number }>>(
    POINTS_KEY,
    [],
  )
    .filter((movement) => movement.customerId === normalized)
    .filter((movement) => !movement.expiresAtMillis || movement.expiresAtMillis > now)
    .reduce((sum, movement) => sum + (movement.points ?? 0), 0);
};

const env = (name: string) => (import.meta.env[name] as string | undefined)?.trim();

const firebaseConfig = () => {
  const apiKey = env("VITE_FIREBASE_API_KEY");
  const projectId = env("VITE_FIREBASE_PROJECT_ID");
  const appId = env("VITE_FIREBASE_APP_ID");

  if (!apiKey || !projectId || !appId) return null;

  return {
    apiKey,
    authDomain: env("VITE_FIREBASE_AUTH_DOMAIN"),
    projectId,
    storageBucket: env("VITE_FIREBASE_STORAGE_BUCKET"),
    messagingSenderId: env("VITE_FIREBASE_MESSAGING_SENDER_ID"),
    appId,
  };
};

let dbPromise: Promise<any | null> | null = null;

export const getDb = async () => {
  if (!browser()) return null;
  if (!dbPromise) {
    dbPromise = (async () => {
      const config = firebaseConfig();
      if (!config) return null;
      try {
        const appModule = await import("firebase/app");
        const firestoreModule = await import("firebase/firestore");
        const app = appModule.getApps().length
          ? appModule.getApps()[0]
          : appModule.initializeApp(config);
        return firestoreModule.getFirestore(app);
      } catch (error) {
        console.warn("Firebase no disponible; usando respaldo local.", error);
        return null;
      }
    })();
  }
  return dbPromise;
};

const setFirestoreDoc = async (collectionName: string, id: string, data: unknown) => {
  const db = await getDb();
  if (!db) return false;
  const { doc, setDoc } = await import("firebase/firestore");
  await setDoc(doc(db, collectionName, id), data, { merge: true });
  return true;
};

const getFirestoreDoc = async <T>(collectionName: string, id: string): Promise<T | null> => {
  const db = await getDb();
  if (!db) return null;
  const { doc, getDoc } = await import("firebase/firestore");
  const snap = await getDoc(doc(db, collectionName, id));
  return snap.exists() ? (snap.data() as T) : null;
};

const todayStamp = () => {
  const date = new Date();
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}${m}${d}`;
};

export const createFolio = () => {
  const part = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DAN-${todayStamp()}-${part}`;
};

const currentBaseUrl = () => (browser() ? window.location.origin : "");

const buildWhatsAppText = (order: OrderRecord) => {
  const deliveryLines =
    order.customer.mode === "domicilio"
      ? [
          `Direccion: ${order.customer.address ?? "-"}`,
          `Colonia: ${order.customer.colonia ?? "-"}`,
          `Referencia: ${order.customer.reference ?? "-"}`,
        ]
      : ["Entrega: Pasar a recoger"];

  const itemLines = order.items.flatMap((item, index) => {
    const lines = [`${index + 1}. ${item.qty} x ${item.name} - ${money(item.price * item.qty)}`];
    if (item.extras?.length) lines.push(`   Extras: ${item.extras.join(", ")}`);
    if (item.notes) lines.push(`   Nota: ${item.notes}`);
    return lines;
  });

  return [
    "*Nuevo pedido - Danna's Comida China*",
    `Folio: ${order.folio}`,
    `Sucursal: ${order.branch.name}`,
    "",
    `Cliente: ${order.customer.name}`,
    `Telefono: ${order.customer.phone}`,
    `Tipo: ${order.customer.mode === "domicilio" ? "A domicilio" : "Recoger"}`,
    ...deliveryLines,
    "",
    "*Productos:*",
    ...itemLines,
    "",
    `Subtotal: ${money(order.subtotal)}`,
    `Total: ${money(order.total)}`,
    `Pago: ${order.payment.method === "efectivo" ? `Efectivo${order.payment.cashWith ? ` (con $${order.payment.cashWith})` : ""}` : "Transferencia"}`,
    order.notes ? `Notas: ${order.notes}` : null,
    "",
    `Comanda: ${order.comandaUrl}`,
    `Tracking cliente: ${order.trackingUrl}`,
  ]
    .filter(Boolean)
    .join("\n");
};

export const buildWhatsAppUrl = (order: OrderRecord) =>
  `https://wa.me/52${order.branch.phone}?text=${encodeURIComponent(buildWhatsAppText(order))}`;

export const createOrderRecord = (input: {
  branch: Branch;
  customer: CustomerData;
  payment: PaymentData;
  items: CartLine[];
  total: number;
  notes?: string;
}) => {
  const now = Date.now();
  const folio = createFolio();
  const base = currentBaseUrl();
  const order: OrderRecord = {
    id: folio,
    folio,
    createdAt: new Date(now).toISOString(),
    createdAtMillis: now,
    updatedAt: new Date(now).toISOString(),
    branch: input.branch,
    customer: input.customer,
    payment: input.payment,
    items: input.items,
    subtotal: input.total,
    total: input.total,
    notes: input.notes || undefined,
    status: "Recibido",
    statusHistory: [{ status: "Recibido", at: new Date(now).toISOString() }],
    comandaUrl: `${base}/comanda.html?id=${encodeURIComponent(folio)}`,
    trackingUrl: `${base}/track?id=${encodeURIComponent(folio)}`,
    pointsEarned: Math.floor(input.total / 10),
  };
  return order;
};

export const submitOrder = async (input: {
  branch: Branch;
  customer: CustomerData;
  payment: PaymentData;
  items: CartLine[];
  total: number;
  notes?: string;
}) => {
  const order = createOrderRecord(input);
  const customerId = cleanPhone(order.customer.phone);
  const expiresAtMillis = Date.now() + ORDER_TTL_DAYS * 24 * 60 * 60 * 1000;
  const pointsExpiresAtMillis = Date.now() + POINTS_TTL_DAYS * 24 * 60 * 60 * 1000;
  const comanda: ComandaRecord = {
    id: order.id,
    folio: order.folio,
    orderId: order.id,
    order,
    createdAt: order.createdAt,
    expiresAt: new Date(expiresAtMillis).toISOString(),
    expiresAtMillis,
  };
  const pointsMovement = {
    id: `${order.id}-earn`,
    customerId,
    orderId: order.id,
    type: "earn",
    amount: order.total,
    points: order.pointsEarned,
    valueMx: order.pointsEarned,
    rule: "Cada $10 de consumo = 1 punto; 1 punto = $1",
    redeemMinPoints: 35,
    createdAt: order.createdAt,
    expiresAt: new Date(pointsExpiresAtMillis).toISOString(),
    expiresAtMillis: pointsExpiresAtMillis,
  };

  saveCustomerDataLocal(order.customer);
  saveOrderLocal(order);
  savePointsLocal(pointsMovement);

  const tasks = [
    setFirestoreDoc("pedidos", order.id, order),
    setFirestoreDoc("comandas", comanda.id, comanda),
    setFirestoreDoc("clientes", customerId, {
      id: customerId,
      ...order.customer,
      updatedAt: order.createdAt,
      lastOrderId: order.id,
      lastBranchId: order.branch.id,
    }),
    setFirestoreDoc("puntos_movimientos", pointsMovement.id, pointsMovement),
  ];

  const savePromise = Promise.allSettled(tasks);
  const results = await Promise.race([
    savePromise,
    new Promise<"timeout">((resolve) =>
      window.setTimeout(() => resolve("timeout"), CHECKOUT_SAVE_TIMEOUT_MS),
    ),
  ]);
  const failures =
    results === "timeout"
      ? tasks.length
      : results.filter((result) => result.status === "rejected").length;

  return {
    order,
    comanda,
    whatsappUrl: buildWhatsAppUrl(order),
    failures,
  };
};

export const loadComanda = async (id: string) => {
  const firestore = await getFirestoreDoc<ComandaRecord>("comandas", id).catch(() => null);
  if (firestore) return firestore;
  const localOrder = loadLocalOrder(id);
  if (!localOrder) return null;
  const expiresAtMillis = localOrder.createdAtMillis + ORDER_TTL_DAYS * 24 * 60 * 60 * 1000;
  return {
    id: localOrder.id,
    folio: localOrder.folio,
    orderId: localOrder.id,
    order: localOrder,
    createdAt: localOrder.createdAt,
    expiresAt: new Date(expiresAtMillis).toISOString(),
    expiresAtMillis,
  } satisfies ComandaRecord;
};

export const loadOrder = async (id: string) => {
  const firestore = await getFirestoreDoc<OrderRecord>("pedidos", id).catch(() => null);
  return firestore ?? loadLocalOrder(id);
};

export const loadOrders = async () => {
  const db = await getDb();
  if (db) {
    try {
      const { collection, getDocs, limit, orderBy, query } = await import("firebase/firestore");
      const snap = await getDocs(
        query(collection(db, "pedidos"), orderBy("createdAtMillis", "desc"), limit(100)),
      );
      return snap.docs.map((docSnap) => docSnap.data() as OrderRecord);
    } catch (error) {
      console.warn("No se pudieron leer pedidos de Firestore.", error);
    }
  }
  return loadLocalOrders();
};

export const updateOrderStatus = async (id: string, status: OrderStatus) => {
  const now = new Date().toISOString();
  const local = loadLocalOrder(id);
  if (local) {
    const updated = {
      ...local,
      status,
      updatedAt: now,
      statusHistory: [...local.statusHistory, { status, at: now }],
    };
    saveOrderLocal(updated);
  }

  const cloud = await loadOrder(id).catch(() => null);
  const statusHistory = [...(cloud?.statusHistory ?? []), { status, at: now }];
  await setFirestoreDoc("pedidos", id, { status, updatedAt: now, statusHistory }).catch(
    () => false,
  );
};

export const seedCatalogForAdmin = async () => {
  const categoryTasks = CATEGORIES.map((category, index) =>
    setFirestoreDoc("categorias", category.id, {
      id: category.id,
      name: category.name,
      nameEn: category.nameEn,
      tagline: category.tagline ?? "",
      builder: category.builder ?? null,
      sort: index,
      active: true,
      updatedAt: new Date().toISOString(),
    }),
  );
  const productTasks = CATEGORIES.flatMap((category) =>
    category.products.map((product, index) =>
      setFirestoreDoc("productos", product.id, {
        ...product,
        categoryId: category.id,
        sort: index,
        active: true,
        updatedAt: new Date().toISOString(),
      }),
    ),
  );

  await Promise.allSettled([
    ...categoryTasks,
    ...productTasks,
    setFirestoreDoc("configuracion", "general", {
      contact: CONTACT,
      branches: BRANCHES,
      points: {
        earnRateMx: 10,
        earnPoints: 1,
        valueMx: 1,
        expiresInMonths: 6,
        redeemMinPoints: 35,
      },
      updatedAt: new Date().toISOString(),
    }),
  ]);
};
