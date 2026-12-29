/**
 * Tipos centrais da Cyber Store.
 * Regra do Cap. 18: valores monetários SEMPRE em centavos inteiros.
 */

/** Valor monetário em centavos inteiros (ex.: 12990 = R$ 129,90). */
export type Cents = number;

/** Papéis de usuário (Cap. 11.1). A autorização é validada no servidor. */
export type UserRole = "customer" | "support" | "manager" | "admin";

/** Estados do pedido (Cap. 9.1). Transições controladas pelo backend. */
export type OrderStatus =
  | "pending_payment"
  | "paid"
  | "awaiting_supplier"
  | "supplier_submitted"
  | "supplier_accepted"
  | "processing"
  | "shipped"
  | "in_transit"
  | "delivered"
  | "cancellation_requested"
  | "cancelled"
  | "refund_pending"
  | "refunded"
  | "supplier_error";

/** Representação monetária tipada. */
export interface Money {
  amountCents: Cents;
  currency: "BRL";
}
