import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Minus, Plus, Printer } from "lucide-react";
import { loadComanda, money, type ComandaRecord } from "@/lib/order-system";

export const Route = createFileRoute("/comanda.html")({
  component: ComandaPage,
});

function ComandaPage() {
  const [comanda, setComanda] = useState<ComandaRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [fontSize, setFontSize] = useState(12);
  const [paperWidth, setPaperWidth] = useState(58);

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id") ?? "";
    loadComanda(id)
      .then(setComanda)
      .finally(() => setLoading(false));
  }, []);

  const expired = !!comanda && comanda.expiresAtMillis < Date.now();
  const order = comanda?.order;

  if (loading) return <ScreenMessage title="Cargando comanda" />;
  if (!comanda || !order) return <ScreenMessage title="Comanda no encontrada" />;
  if (expired)
    return (
      <ScreenMessage
        title="Comanda expirada"
        detail="La vigencia se valida aqui en comanda.html."
      />
    );

  return (
    <main className="min-h-screen bg-neutral-100 p-4 text-brand-black">
      <div className="mx-auto max-w-md">
        <div className="mb-4 rounded-2xl bg-white border border-border p-3 flex items-center justify-between gap-3 print:hidden">
          <button
            onClick={() => window.print()}
            className="btn-brand btn-brand-hover rounded-full px-4 py-2 text-white text-sm font-bold inline-flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Imprimir
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFontSize((v) => Math.max(10, v - 1))}
              className="w-9 h-9 rounded-full border grid place-items-center"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold w-12 text-center">{fontSize}px</span>
            <button
              onClick={() => setFontSize((v) => Math.min(18, v + 1))}
              className="w-9 h-9 rounded-full border grid place-items-center"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={() => setPaperWidth((w) => (w === 58 ? 80 : 58))}
            className="rounded-full border px-3 py-2 text-xs font-bold"
          >
            {paperWidth}mm
          </button>
        </div>

        <article
          className="mx-auto bg-white text-black shadow-brand print:shadow-none"
          style={{
            width: `${paperWidth}mm`,
            padding: "4mm",
            fontSize: `${fontSize}px`,
            lineHeight: 1.25,
          }}
        >
          <div className="text-center">
            <div className="font-black text-base">DANNA'S COMIDA CHINA</div>
            <div>{order.branch.name}</div>
            <div>{order.branch.address}</div>
            <div>Tel: {order.branch.phone}</div>
          </div>
          <Hr />
          <div>
            <b>Folio:</b> {order.folio}
          </div>
          <div>
            <b>Fecha:</b> {new Date(order.createdAt).toLocaleString("es-MX")}
          </div>
          <div>
            <b>Estado:</b> {order.status}
          </div>
          <Hr />
          <div>
            <b>Cliente:</b> {order.customer.name}
          </div>
          <div>
            <b>Tel:</b> {order.customer.phone}
          </div>
          <div>
            <b>Entrega:</b> {order.customer.mode === "domicilio" ? "Domicilio" : "Recoger"}
          </div>
          {order.customer.mode === "domicilio" && (
            <>
              <div>
                <b>Direccion:</b> {order.customer.address}
              </div>
              <div>
                <b>Colonia:</b> {order.customer.colonia}
              </div>
              <div>
                <b>Ref:</b> {order.customer.reference}
              </div>
            </>
          )}
          <Hr />
          {order.items.map((item) => (
            <div key={item.key} className="mb-2">
              <div className="flex justify-between gap-2">
                <b>
                  {item.qty} x {item.name}
                </b>
                <b>{money(item.price * item.qty)}</b>
              </div>
              {item.extras?.length ? <div>Extras: {item.extras.join(", ")}</div> : null}
              {item.notes ? <div>Nota: {item.notes}</div> : null}
            </div>
          ))}
          <Hr />
          <div className="flex justify-between">
            <b>Subtotal</b>
            <b>{money(order.subtotal)}</b>
          </div>
          <div className="flex justify-between text-base">
            <b>Total</b>
            <b>{money(order.total)}</b>
          </div>
          <div>
            Pago: {order.payment.method}
            {order.payment.cashWith ? ` con $${order.payment.cashWith}` : ""}
          </div>
          {order.notes ? <div>Notas: {order.notes}</div> : null}
          <Hr />
          <div className="text-center">Gracias por tu pedido</div>
        </article>
      </div>
      <style>{`
        @media print {
          @page { size: ${paperWidth}mm auto; margin: 0; }
          body { background: white; }
          main { padding: 0 !important; background: white !important; }
          article { width: ${paperWidth}mm !important; }
        }
      `}</style>
    </main>
  );
}

function Hr() {
  return <div className="my-2 border-t border-dashed border-black" />;
}

function ScreenMessage({ title, detail }: { title: string; detail?: string }) {
  return (
    <main className="min-h-screen bg-oriental-pattern grid place-items-center p-4">
      <div className="max-w-sm rounded-3xl bg-white p-6 text-center shadow-brand">
        <h1 className="font-display text-3xl">{title}</h1>
        {detail ? <p className="text-sm text-muted-foreground mt-2">{detail}</p> : null}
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
