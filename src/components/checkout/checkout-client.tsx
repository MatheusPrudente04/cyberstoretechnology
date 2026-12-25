"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Tag, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, authInputCls } from "@/components/auth/form-ui";
import { useCart } from "@/components/cart/cart-provider";
import {
  checkoutFormSchema,
  type CheckoutFormValues,
  type QuoteResult,
} from "@/lib/validations/sales";
import { formatBRL, cn } from "@/lib/utils";

const inputCls = cn(authInputCls, "h-10");

/**
 * Checkout (Fase 5). O cliente só envia { product_id, quantity, variant },
 * endereço e CEP — preços, frete e desconto vêm SEMPRE do servidor
 * (POST /api/checkout/quote) e a criação do pedido (POST /api/orders)
 * roda a função SQL `create_order`, que recalcula tudo em transação.
 * Sem simulação de pagamento: o pedido nasce "aguardando pagamento"
 * e o Mercado Pago entra na Fase 6.
 */
export function CheckoutClient() {
  const router = useRouter();
  const cart = useCart();

  const [quote, setQuote] = useState<QuoteResult | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutFormSchema),
    defaultValues: {
      recipient: "",
      street: "",
      street_number: "",
      complement: "",
      district: "",
      city: "",
      state: "",
      cep: "",
      coupon: "",
    },
  });

  const items = cart.items;
  const cepRaw = watch("cep") ?? "";
  const cepDigits = useMemo(() => cepRaw.replace(/\D/g, ""), [cepRaw]);

  // Cotação: debounce + abort; o servidor relê tudo do banco.
  useEffect(() => {
    if (items.length === 0 || cepDigits.length !== 8) {
      setQuote(null);
      setQuoteError(null);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setQuoteLoading(true);
      try {
        const res = await fetch("/api/checkout/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({
              product_id: i.productId,
              quantity: i.quantity,
              variant: i.variant ?? null,
            })),
            cep: cepDigits,
            coupon: appliedCoupon,
          }),
          signal: controller.signal,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          error?: string;
          data?: QuoteResult;
        };
        if (controller.signal.aborted) return;
        if (!res.ok || !data.ok || !data.data) {
          setQuote(null);
          setQuoteError(data.error ?? "Não foi possível calcular a cotação.");
          return;
        }
        setQuoteError(null);
        setQuote(data.data);
      } catch {
        if (!controller.signal.aborted) {
          setQuote(null);
          setQuoteError("Falha de conexão ao calcular o frete. Tente novamente.");
        }
      } finally {
        if (!controller.signal.aborted) setQuoteLoading(false);
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [items, cepDigits, appliedCoupon]);

  const emptyCart = items.length === 0;
  const freightUnavailable = quote !== null && !quote.freight.available;
  const outOfStock = quote !== null && quote.items.some((i) => !i.stock_ok);
  const canSubmit =
    !emptyCart &&
    quote !== null &&
    !quoteLoading &&
    !freightUnavailable &&
    !outOfStock &&
    !submitting;

  function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    setAppliedCoupon(code || null);
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput("");
  }

  async function onSubmit(values: CheckoutFormValues) {
    setSubmitError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            product_id: i.productId,
            quantity: i.quantity,
            variant: i.variant ?? null,
          })),
          address: {
            recipient: values.recipient,
            street: values.street,
            street_number: values.street_number,
            complement: values.complement ?? "",
            district: values.district ?? "",
            city: values.city,
            state: values.state,
          },
          cep: cepDigits,
          coupon: appliedCoupon,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        data?: { number: number };
      };
      if (!res.ok || !data.ok || !data.data) {
        setSubmitError(data.error ?? "Não foi possível criar o pedido.");
        return;
      }
      cart.clear();
      router.push(`/conta/pedidos/${data.data.number}`);
      router.refresh();
    } catch {
      setSubmitError("Falha de conexão. Tente novamente.");
    } finally {
      setSubmitting(false);
    }
  }

  if (emptyCart) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
        <p className="font-medium text-grafite">Seu carrinho está vazio</p>
        <p className="mt-1 text-sm text-gray-500">Adicione produtos antes de finalizar.</p>
        <Link
          href="/produtos"
          className="mt-5 inline-block text-sm font-medium text-brand hover:underline"
        >
          Ver produtos
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-8 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {submitError}
          </div>
        )}

        {/* Itens (resumo; editar no carrinho) */}
        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <h2 className="font-semibold text-grafite">Itens</h2>
            <Link
              href="/carrinho"
              className="text-sm font-medium text-brand hover:underline"
            >
              Editar carrinho
            </Link>
          </div>
          <ul className="divide-y divide-gray-100">
            {items.map((item) => (
              <li
                key={`${item.productId}::${item.variant ?? ""}`}
                className="flex items-start justify-between gap-4 px-5 py-4"
              >
                <div>
                  <p className="font-medium text-grafite">{item.name}</p>
                  {item.variant && <p className="text-sm text-gray-500">{item.variant}</p>}
                  <p className="mt-1 text-sm text-gray-500">
                    {item.quantity} × {formatBRL(item.priceCents)}
                  </p>
                </div>
                <span className="font-medium">
                  {formatBRL(item.priceCents * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Endereço + CEP */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-grafite">Endereço de entrega</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Nome de quem recebe" error={errors.recipient?.message}>
              <input type="text" className={inputCls} {...register("recipient")} />
            </Field>
            <Field label="CEP" error={errors.cep?.message}>
              <input
                type="text"
                inputMode="numeric"
                maxLength={9}
                placeholder="01310-100"
                className={inputCls}
                {...register("cep")}
              />
            </Field>
            <Field label="Endereço" error={errors.street?.message}>
              <input
                type="text"
                placeholder="Rua, avenida…"
                className={inputCls}
                {...register("street")}
              />
            </Field>
            <Field label="Número" error={errors.street_number?.message}>
              <input type="text" className={inputCls} {...register("street_number")} />
            </Field>
            <Field label="Complemento (opcional)" error={errors.complement?.message}>
              <input type="text" placeholder="Ap, bloco…" className={inputCls} {...register("complement")} />
            </Field>
            <Field label="Bairro (opcional)" error={errors.district?.message}>
              <input type="text" className={inputCls} {...register("district")} />
            </Field>
            <Field label="Cidade" error={errors.city?.message}>
              <input type="text" className={inputCls} {...register("city")} />
            </Field>
            <Field label="UF" error={errors.state?.message}>
              <input
                type="text"
                maxLength={2}
                placeholder="SP"
                className={inputCls}
                {...register("state")}
              />
            </Field>
          </div>
          <p className="mt-3 text-xs text-gray-500">
            O endereço é salvo no pedido e também na sua conta para os próximos compras.
          </p>
        </section>

        {/* Cupom */}
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="flex items-center gap-2 font-semibold text-grafite">
            <Tag className="h-4 w-4" /> Cupom de desconto
          </h2>
          {appliedCoupon ? (
            <div className="mt-3 flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-sm font-medium text-green-700">
                {appliedCoupon}
                <button
                  type="button"
                  onClick={removeCoupon}
                  aria-label="Remover cupom"
                  className="hover:text-green-900"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
              <span className="text-sm text-gray-500">
                {quote?.coupon.valid
                  ? "Cupom aplicado na cotação."
                  : quote?.coupon.message ?? "Verificando…"}
              </span>
            </div>
          ) : (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="BEMVINDO10"
                maxLength={32}
                className={cn(inputCls, "flex-1 uppercase")}
              />
              <Button type="button" variant="outline" onClick={applyCoupon}>
                Aplicar
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Resumo */}
      <aside className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="font-semibold text-grafite">Resumo</h2>

          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-gray-600">
              <dt>Subtotal</dt>
              <dd>{formatBRL(cart.subtotalCents)}</dd>
            </div>

            <div className="flex justify-between text-gray-600">
              <dt className="flex items-center gap-1.5">
                Frete
                {quoteLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              </dt>
              <dd>
                {quote === null ? (
                  <span className="text-gray-400">informe o CEP</span>
                ) : freightUnavailable ? (
                  <span className="font-medium text-red-600">indisponível</span>
                ) : (
                  `${formatBRL(quote.freight_cents ?? 0)}${
                    quote.freight.estimated_days
                      ? ` · ${quote.freight.estimated_days} dias`
                      : ""
                  }`
                )}
              </dd>
            </div>

            {quote !== null && quote.discount_cents > 0 && (
              <div className="flex justify-between text-green-700">
                <dt>Desconto{quote.coupon.code ? ` (${quote.coupon.code})` : ""}</dt>
                <dd>− {formatBRL(quote.discount_cents)}</dd>
              </div>
            )}

            <div className="flex justify-between border-t border-gray-100 pt-2 text-base font-semibold text-grafite">
              <dt>Total</dt>
              <dd>
                {quote !== null && !freightUnavailable
                  ? formatBRL(quote.total_cents)
                  : formatBRL(cart.subtotalCents)}
              </dd>
            </div>
          </dl>

          {quoteError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{quoteError}</p>
          )}
          {freightUnavailable && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              Não entregamos para este CEP ainda. Verifique o CEP ou fale com o suporte — não
              inventamos frete.
            </p>
          )}
          {outOfStock && (
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Um ou mais itens ficaram sem estoque. Ajuste o carrinho para continuar.
            </p>
          )}

          <Button
            type="submit"
            className="mt-5 w-full"
            disabled={!canSubmit}
            aria-busy={submitting}
          >
            {submitting ? "Criando pedido…" : "Finalizar pedido"}
          </Button>

          <p className="mt-3 text-xs leading-relaxed text-gray-500">
            <strong>Sem cobrança agora:</strong> este pedido nasce como{" "}
            <em>aguardando pagamento</em>. A integração com o Mercado Pago (cartão, Pix e
            boleto) é a Fase 6 — nenhum pagamento é simulado.
          </p>
        </div>
      </aside>
    </form>
  );
}
