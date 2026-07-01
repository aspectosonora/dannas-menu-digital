import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { RefreshCw, Settings, ShoppingBag } from "lucide-react";
import {
  loadOrders,
  money,
  seedCatalogForAdmin,
  updateOrderStatus,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/order-system";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

const STATUSES: OrderStatus[] = ["Recibido", "Preparando", "En camino", "Entregado", "Cancelado"];

function AdminPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const refresh = async () => {
    setLoading(true);
    const data = await loadOrders();
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    refresh();
  }, []);

  const changeStatus = async (id: string, status: OrderStatus) => {
    setMessage("Actualizando estado...");
    await updateOrderStatus(id, status);
    await refresh();
    setMessage("Estado actualizado.");
  };

  const syncCatalog = async () => {
    setMessage("Sincronizando catalogo...");
    await seedCatalogForAdmin();
    setMessage("Catalogo preparado en categorias, productos y configuracion.");
  };

  return (
    <main className="min-h-screen bg-oriental-pattern p-4">
      <div className="mx-auto max-w-5xl rounded-3xl bg-white shadow-brand overflow-hidden">
        <div className="bg-brand-black text-white p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-brand-gold">Danna's</div>
            <h1 className="font-display text-3xl leading-none">ADMIN PEDIDOS</h1>
          </div>
          <div className="flex gap-2">
            <button
              onClick={refresh}
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-bold inline-flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" /> Actualizar
            </button>
            <button
              onClick={syncCatalog}
              className="rounded-full bg-brand-gold text-brand-black px-4 py-2 text-sm font-bold inline-flex items-center gap-2"
            >
              <Settings className="w-4 h-4" /> Preparar catalogo
            </button>
          </div>
        </div>

        <div className="p-5">
          {message ? (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-100 p-3 text-sm font-bold text-brand-red">
              {message}
            </div>
          ) : null}
          {loading ? (
            <div className="py-16 text-center text-muted-foreground">Cargando pedidos...</div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              <ShoppingBag className="w-10 h-10 mx-auto mb-3 opacity-40" />
              Aun no hay pedidos visibles.
            </div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <article key={order.id} className="rounded-2xl border border-border p-4">
                  <div className="flex flex-wrap justify-between gap-3">
                    <div>
                      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">
                        {new Date(order.createdAt).toLocaleString("es-MX")}
                      </div>
                      <h2 className="font-display text-2xl leading-none">{order.folio}</h2>
                      <div className="text-sm text-muted-foreground">
                        {order.customer.name} · {order.customer.phone} · {order.branch.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-brand-red text-xl">
                        {money(order.total)}
                      </div>
                      <a
                        href={order.comandaUrl}
                        target="_blank"
                        className="text-xs font-bold underline"
                      >
                        Comanda
                      </a>
                    </div>
                  </div>

                  <div className="mt-3 grid gap-2 text-sm">
                    {order.items.map((item) => (
                      <div
                        key={item.key}
                        className="flex justify-between gap-3 rounded-xl bg-muted px-3 py-2"
                      >
                        <span>
                          {item.qty} x {item.name}
                        </span>
                        <b>{money(item.qty * item.price)}</b>
                      </div>
                    ))}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {STATUSES.map((status) => (
                      <button
                        key={status}
                        onClick={() => changeStatus(order.id, status)}
                        className={`rounded-full px-3 py-2 text-xs font-extrabold uppercase tracking-widest border ${
                          order.status === status
                            ? "bg-brand-red text-white border-brand-red"
                            : "bg-white text-brand-black border-border"
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
