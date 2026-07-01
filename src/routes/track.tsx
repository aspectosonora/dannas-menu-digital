import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, MapPin, ShoppingBag } from "lucide-react";
import { loadOrder, money, type OrderRecord, type OrderStatus } from "@/lib/order-system";

export const Route = createFileRoute("/track")({
  component: TrackPage,
});

const STATUSES: OrderStatus[] = ["Recibido", "Preparando", "En camino", "Entregado"];

function TrackPage() {
  const [order, setOrder] = useState<OrderRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") ?? "";
    loadOrder(id)
      .then(setOrder)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <TrackShell title="Buscando pedido" />;
  if (!order) return <TrackShell title="Pedido no encontrado" />;

  const activeIndex = order.status === "Cancelado" ? -1 : STATUSES.indexOf(order.status);

  return (
    <main className="min-h-screen bg-oriental-pattern p-4">
      <div className="mx-auto max-w-[520px] rounded-3xl bg-white shadow-brand overflow-hidden">
        <div className="bg-brand-black text-white p-5">
          <div className="text-[10px] uppercase tracking-widest text-brand-gold">Tracking</div>
          <h1 className="font-display text-3xl leading-none">PEDIDO {order.folio}</h1>
          <div className="mt-2 text-sm opacity-80">{order.branch.name}</div>
        </div>
        <div className="p-5 space-y-5">
          {order.status === "Cancelado" ? (
            <div className="rounded-2xl bg-red-50 border border-red-200 p-4 text-brand-red font-bold">
              Pedido cancelado
            </div>
          ) : (
            <div className="space-y-3">
              {STATUSES.map((status, index) => {
                const done = index <= activeIndex;
                return (
                  <div key={status} className="flex items-center gap-3">
                    <span
                      className={`w-9 h-9 rounded-full grid place-items-center ${done ? "bg-brand-red text-white" : "bg-muted text-muted-foreground"}`}
                    >
                      {done ? <CheckCircle2 className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
                    </span>
                    <span
                      className={`font-bold ${done ? "text-brand-black" : "text-muted-foreground"}`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="rounded-2xl border border-border p-4">
            <div className="flex items-center gap-2 font-bold mb-2">
              <ShoppingBag className="w-4 h-4 text-brand-red" /> Resumen
            </div>
            {order.items.map((item) => (
              <div key={item.key} className="flex justify-between gap-3 text-sm py-1">
                <span>
                  {item.qty} x {item.name}
                </span>
                <b>{money(item.qty * item.price)}</b>
              </div>
            ))}
            <div className="border-t border-border mt-3 pt-3 flex justify-between font-extrabold">
              <span>Total</span>
              <span className="text-brand-red">{money(order.total)}</span>
            </div>
          </div>

          <div className="rounded-2xl border border-border p-4 text-sm">
            <div className="flex items-center gap-2 font-bold mb-2">
              <MapPin className="w-4 h-4 text-brand-red" /> Entrega
            </div>
            <div>{order.customer.mode === "domicilio" ? "A domicilio" : "Pasar a recoger"}</div>
            {order.customer.mode === "domicilio" ? (
              <div className="text-muted-foreground">
                {order.customer.address}, {order.customer.colonia}
              </div>
            ) : null}
          </div>

          <a
            href="/"
            className="w-full btn-brand btn-brand-hover rounded-full py-3 text-white font-bold text-sm uppercase tracking-widest inline-flex justify-center"
          >
            Volver al menu
          </a>
        </div>
      </div>
    </main>
  );
}

function TrackShell({ title }: { title: string }) {
  return (
    <main className="min-h-screen bg-oriental-pattern grid place-items-center p-4">
      <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-brand">
        <h1 className="font-display text-3xl">{title}</h1>
        <a
          href="/"
          className="mt-4 inline-flex btn-brand btn-brand-hover rounded-full px-5 py-3 text-white text-sm font-bold"
        >
          Volver al menu
        </a>
      </div>
    </main>
  );
}
