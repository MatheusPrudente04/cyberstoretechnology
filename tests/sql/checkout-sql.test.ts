import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Testes de SQL reais (PGlite = Postgres em WASM).
 * Executam as migrations 0001–0004 e validam:
 * - triggers de identidade, RLS e grants (mimicking Supabase);
 * - get_freight_info / validate_coupon / quote_order / create_order;
 * - recálculo de dinheiro no servidor, snapshot e baixa de estoque.
 *
 * O schema `auth` é um stub local equivalente ao do Supabase
 * (auth.users + auth.uid() lendo um GUC de sessão).
 */

let db: PGlite;

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const STAFF = "33333333-3333-4333-8333-333333333333";

async function asRole(uid: string | null) {
  await db.query<Record<string, unknown>>("reset role");
  await db.query<Record<string, unknown>>(`select set_config('test.uid', $1, false)`, [uid ?? ""]);
  await db.query<Record<string, unknown>>(`set role ${uid ? "authenticated" : "anon"}`);
}

async function asSuper() {
  await db.query<Record<string, unknown>>("reset role");
  await db.query<Record<string, unknown>>(`select set_config('test.uid', '', false)`);
}

async function productId(slug: string): Promise<string> {
  const r = await db.query<Record<string, unknown>>(`select id from products where slug = $1`, [slug]);
  return r.rows[0].id as string;
}

beforeAll(async () => {
  db = new PGlite();

  // ---- stub do ambiente Supabase ----
  await db.exec(`
    create schema auth;
    create table auth.users (
      id uuid primary key,
      email text,
      raw_user_meta_data jsonb not null default '{}'::jsonb,
      created_at timestamptz not null default now()
    );
    create function auth.uid() returns uuid
      language sql stable
      as $$ select nullif(current_setting('test.uid', true), '')::uuid $$;
    create role anon nologin;
    create role authenticated nologin;
  `);

  // ---- migrations reais, em ordem ----
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  expect(files.length).toBe(5); // 0001–0005 (0005 = grants de tabela)
  for (const f of files) {
    await db.exec(readFileSync(path.join(dir, f), "utf8"));
  }

  // ---- grants equivalentes aos defaults do Supabase ----
  await db.exec(`
    grant usage on schema public to anon, authenticated;
    grant usage on schema auth to anon, authenticated;
    grant select, insert, update, delete on all tables in schema public to anon, authenticated;
    grant usage, select on all sequences in schema public to anon, authenticated;
    grant execute on all functions in schema public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
  `);

  // ---- cenário ----
  await db.exec(`
    insert into auth.users (id, email, raw_user_meta_data) values
      ('${USER_A}', 'a@test.dev', '{"name":"Cliente A"}'),
      ('${USER_B}', 'b@test.dev', '{"name":"Cliente B"}'),
      ('${STAFF}', 'staff@test.dev', '{"name":"Staff"}');
    update public.user_roles set role = 'admin' where user_id = '${STAFF}';

    insert into public.categories (slug, name) values ('test-cat', 'Categoria Teste');

    insert into public.products
      (slug, name, brand, sku, category_id, price_cents, cost_cents, stock, weight_g, specs)
    select 'p1', 'Produto Um', 'MarcaX', 'SKU-1', id, 10000, 5000, 5, 1500, '{}'::jsonb
    from public.categories where slug = 'test-cat';

    insert into public.products
      (slug, name, brand, sku, category_id, price_cents, stock, weight_g, specs, active)
    select 'p2-inativo', 'Inativo', 'MarcaX', 'SKU-2', id, 9999, 10, 100, '{}'::jsonb, false
    from public.categories where slug = 'test-cat';

    insert into public.shipping_rates (cep_start, cep_end, base_cents, per_kg_cents, estimated_days)
    values ('01000000', '19999999', 1990, 390, 3),
           ('40000000', '99999999', 2990, 590, 7);

    insert into public.coupons (code, type, value, min_order_cents, expires_at)
    values ('TESTE10', 'percent', 10, 0, null),
           ('FIXO50', 'fixed', 5000, 0, null),
           ('VENCIDO', 'percent', 50, 0, now() - interval '1 day'),
           ('MINIMO', 'percent', 20, 999999, null);
  `);
}, 120_000);

afterAll(async () => {
  await db?.close();
});

describe("migrations + identidade", () => {
  it("cria as tabelas do checkout com RLS habilitado", async () => {
    const r = await db.query<{ t: string; rls: boolean }>(
      `select c.relname as t, c.relrowsecurity as rls
       from pg_class c join pg_namespace n on n.oid = c.relnamespace
       where n.nspname = 'public'
         and c.relname in ('orders','order_items','coupons','coupon_redemptions','shipping_rates')
       order by 1`,
    );
    expect(r.rows.length).toBe(5);
    expect(r.rows.every((x) => x.rls)).toBe(true);
  });

  it("trigger handle_new_user cria profile + papel customer", async () => {
    const r = await db.query<Record<string, unknown>>(
      `select p.email, ur.role from profiles p join user_roles ur on ur.user_id = p.id
       where p.id = '${USER_A}'`,
    );
    expect(r.rows).toEqual([{ email: "a@test.dev", role: "customer" }]);
  });

  it("papel admin atribuído ao staff", async () => {
    const r = await db.query<Record<string, unknown>>(`select role from user_roles where user_id = '${STAFF}'`);
    expect(r.rows[0].role).toBe("admin");
  });
});

describe("RLS", () => {
  it("anon vê apenas produtos ativos", async () => {
    await asRole(null);
    const r = await db.query<{ slug: string }>(`select slug from products order by slug`);
    expect(r.rows.map((x) => x.slug)).toEqual(["p1"]);
  });

  it("anon não lê orders nem coupons", async () => {
    await asRole(null);
    const o = await db.query<Record<string, unknown>>(`select count(*) as c from orders`);
    const c = await db.query<Record<string, unknown>>(`select count(*) as c from coupons`);
    expect(Number(o.rows[0].c)).toBe(0);
    expect(Number(c.rows[0].c)).toBe(0);
  });

  it("cliente comum NÃO insere produtos (sem policy de insert)", async () => {
    await asRole(USER_A);
    await expect(
      db.query<Record<string, unknown>>(
        `insert into products (slug, name, brand, sku, category_id, price_cents, stock, weight_g)
         select 'x', 'X', 'X', 'X', id, 100, 1, 1 from categories limit 1`,
      ),
    ).rejects.toThrow();
  });

  it("shipping_rates ativas são públicas; inativas não", async () => {
    await asRole(null);
    const visible = await db.query<Record<string, unknown>>(`select count(*) as c from shipping_rates`);
    expect(Number(visible.rows[0].c)).toBe(2);
    await asSuper();
    await db.exec(`insert into public.shipping_rates (cep_start, cep_end, base_cents) values ('00000000','00000001', 100); update public.shipping_rates set active = false where cep_start = '00000000';`);
    await asRole(null);
    const after = await db.query<Record<string, unknown>>(`select count(*) as c from shipping_rates`);
    expect(Number(after.rows[0].c)).toBe(2);
  });
});

describe("get_freight_info / validate_coupon", () => {
  it("frete: base + ceil(kg) * por_kg (CEP SP, 3 kg)", async () => {
    const r = await db.query<{ f: Record<string, unknown> }>(
      `select get_freight_info('01310-100', 3000) as f`,
    );
    expect(r.rows[0].f).toMatchObject({
      available: true,
      freight_cents: 1990 + 3 * 390,
      estimated_days: 3,
    });
  });

  it("frete: peso fracionado arredonda para cima (mín 1 kg)", async () => {
    const r = await db.query<{ f: Record<string, unknown> }>(
      `select get_freight_info('01310100', 1500) as f`,
    );
    expect(r.rows[0].f).toMatchObject({ freight_cents: 1990 + 2 * 390 });
  });

  it("frete: CEP sem tarifa → available=false", async () => {
    const r = await db.query<{ f: Record<string, unknown> }>(
      `select get_freight_info('30000000', 1000) as f`,
    );
    expect(r.rows[0].f.available).toBe(false);
  });

  it("frete: CEP inválido → available=false", async () => {
    const r = await db.query<{ f: Record<string, unknown> }>(
      `select get_freight_info('abc', 1000) as f`,
    );
    expect(r.rows[0].f.available).toBe(false);
  });

  it("cupom percentual, fixo, vencido e mínimo", async () => {
    const pct = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('teste10', 20000) as c`,
    );
    expect(pct.rows[0].c).toMatchObject({ valid: true, discount_cents: 2000, code: "TESTE10" });

    const fix = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('FIXO50', 20000) as c`,
    );
    expect(fix.rows[0].c).toMatchObject({ valid: true, discount_cents: 5000 });

    const exp = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('VENCIDO', 20000) as c`,
    );
    expect(exp.rows[0].c.valid).toBe(false);

    const min = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('MINIMO', 20000) as c`,
    );
    expect(min.rows[0].c.valid).toBe(false);

    const none = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('NAOEXISTE', 20000) as c`,
    );
    expect(none.rows[0].c.valid).toBe(false);

    const empty = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon(null, 20000) as c`,
    );
    expect(empty.rows[0].c).toMatchObject({ valid: true, discount_cents: 0 });
  });

  it("desconto nunca deixa o subtotal negativo", async () => {
    const r = await db.query<{ c: Record<string, unknown> }>(
      `select validate_coupon('FIXO50', 3000) as c`,
    );
    expect(r.rows[0].c).toMatchObject({ valid: true, discount_cents: 3000 });
  });
});

describe("quote_order (cotação sem gravação)", () => {
  it("recalcular tudo a partir do banco: subtotal, frete, peso", async () => {
    const p1 = await productId("p1");
    const r = await db.query<{ q: Record<string, unknown> }>(
      `select quote_order($1::jsonb, '01310-100', null) as q`,
      [JSON.stringify([{ product_id: p1, quantity: 2 }])],
    );
    const q = r.rows[0].q;
    expect(q.subtotal_cents).toBe(20000); // preço NÃO vem do cliente
    expect(q.weight_g).toBe(3000);
    expect(q.freight_cents).toBe(1990 + 3 * 390);
    expect(q.total_cents).toBe(20000 + 3160);
    expect(Array.isArray(q.items)).toBe(true);
    expect((q.items as Array<Record<string, unknown>>)[0]).toMatchObject({
      quantity: 2,
      unit_price_cents: 10000,
      line_total_cents: 20000,
      stock_ok: true,
    });
  });

  it("aplica cupom na cotação e informa mensagem quando inválido", async () => {
    const p1 = await productId("p1");
    const ok = await db.query<{ q: Record<string, unknown> }>(
      `select quote_order($1::jsonb, '01310100', 'TESTE10') as q`,
      [JSON.stringify([{ product_id: p1, quantity: 1 }])],
    );
    expect(ok.rows[0].q.discount_cents).toBe(1000);

    const bad = await db.query<{ q: Record<string, unknown> }>(
      `select quote_order($1::jsonb, '01310100', 'NAOEXISTE') as q`,
      [JSON.stringify([{ product_id: p1, quantity: 1 }])],
    );
    expect(bad.rows[0].q.discount_cents).toBe(0);
    expect((bad.rows[0].q.coupon as Record<string, unknown>).valid).toBe(false);
  });

  it("produto inexistente/inativo rejeita a cotação", async () => {
    await asSuper();
    const inactive = await productId("p2-inativo");
    await asRole(null);
    await expect(
      db.query<Record<string, unknown>>(`select quote_order($1::jsonb, '01310100', null)`, [
        JSON.stringify([{ product_id: inactive, quantity: 1 }]),
      ]),
    ).rejects.toThrow(/indisponível/);
  });
});

describe("create_order (transação completa)", () => {
  let orderId: string;

  it("exige sessão autenticada", async () => {
    await asRole(null);
    const p1 = await productId("p1");
    await expect(
      db.query<Record<string, unknown>>(`select create_order($1::jsonb, $2::jsonb, '01310100', null)`, [
        JSON.stringify([{ product_id: p1, quantity: 1 }]),
        JSON.stringify({ recipient: "A", street: "Rua X", street_number: "1", city: "SP", state: "SP" }),
      ]),
    ).rejects.toThrow(/Sessão/);
  });

  it("cria pedido com snapshot, baixa estoque e salva endereço", async () => {
    await asRole(USER_A);
    const p1 = await productId("p1");
    const r = await db.query<{ o: Record<string, unknown> }>(
      `select create_order($1::jsonb, $2::jsonb, '01310-100', 'TESTE10') as o`,
      [
        JSON.stringify([{ product_id: p1, quantity: 2, variant: "Preto" }]),
        JSON.stringify({
          recipient: "Cliente A",
          street: "Rua das Flores",
          street_number: "42",
          complement: "Ap 12",
          district: "Centro",
          city: "São Paulo",
          state: "sp",
          country: "BR",
        }),
      ],
    );
    const o = r.rows[0].o;
    orderId = o.order_id as string;

    expect(o.subtotal_cents).toBe(20000);
    expect(o.freight_cents).toBe(3160); // 1990 + 3kg * 390
    expect(o.discount_cents).toBe(2000); // 10%
    expect(o.total_cents).toBe(21160);
    expect(o.status).toBe("pending_payment");
    expect(Number(o.number)).toBeGreaterThan(0);

    // estoque 5 → 3
    const stock = await db.query<{ stock: number }>(`select stock from products where slug = 'p1'`);
    expect(stock.rows[0].stock).toBe(3);

    // snapshot do item (nome + preço congelados)
    const items = await db.query<{
      name: string;
      unit_price_cents: number;
      line_total_cents: number;
      variant: string | null;
    }>(`select name, unit_price_cents, line_total_cents, variant from order_items where order_id = $1`, [
      orderId,
    ]);
    expect(items.rows).toEqual([
      { name: "Produto Um", unit_price_cents: 10000, line_total_cents: 20000, variant: "Preto" },
    ]);

    // endereço congelado no pedido (snapshot)
    const orderAddr = await db.query<{ recipient: string; city: string; state: string; street_number: string }>(
      `select recipient, city, state, street_number from orders where id = $1`,
      [orderId],
    );
    expect(orderAddr.rows[0]).toEqual({
      recipient: "Cliente A",
      city: "São Paulo",
      state: "SP",
      street_number: "42",
    });

    // endereço salvo p/ reutilização
    const addr = await db.query<{ c: number }>(
      `select count(*)::int as c from addresses where user_id = '${USER_A}'`,
    );
    expect(addr.rows[0].c).toBe(1);
  });

  it("mudança de preço posterior NÃO altera o pedido (snapshot)", async () => {
    await asSuper();
    await db.exec(`update products set price_cents = 20000 where slug = 'p1'`);
    const item = await db.query<{ unit_price_cents: number }>(
      `select unit_price_cents from order_items where order_id = $1`,
      [orderId],
    );
    expect(item.rows[0].unit_price_cents).toBe(10000);
    await db.exec(`update products set price_cents = 10000 where slug = 'p1'`);
  });

  it("estoque insuficiente → erro e NENHUM pedido criado (rollback)", async () => {
    await asRole(USER_A);
    const before = await db.query<{ c: number }>(
      `select count(*)::int as c from orders where user_id = '${USER_A}'`,
    );
    const p1 = await productId("p1");
    await expect(
      db.query<Record<string, unknown>>(`select create_order($1::jsonb, $2::jsonb, '01310100', null)`, [
        JSON.stringify([{ product_id: p1, quantity: 99 }]),
        JSON.stringify({ recipient: "A", street: "Rua X", street_number: "1", city: "SP", state: "SP" }),
      ]),
    ).rejects.toThrow(/Estoque insuficiente/);

    const after = await db.query<{ c: number }>(
      `select count(*)::int as c from orders where user_id = '${USER_A}'`,
    );
    expect(after.rows[0].c).toBe(before.rows[0].c);
  });

  it("cupom inválido → erro e rollback", async () => {
    await asRole(USER_A);
    const p1 = await productId("p1");
    await expect(
      db.query<Record<string, unknown>>(`select create_order($1::jsonb, $2::jsonb, '01310100', 'NAOEXISTE')`, [
        JSON.stringify([{ product_id: p1, quantity: 1 }]),
        JSON.stringify({ recipient: "A", street: "Rua X", street_number: "1", city: "SP", state: "SP" }),
      ]),
    ).rejects.toThrow(/Cupom/);
  });

  it("endereço incompleto → erro", async () => {
    await asRole(USER_A);
    const p1 = await productId("p1");
    await expect(
      db.query<Record<string, unknown>>(`select create_order($1::jsonb, $2::jsonb, '01310100', null)`, [
        JSON.stringify([{ product_id: p1, quantity: 1 }]),
        JSON.stringify({ recipient: "A", street: "Rua X" }),
      ]),
    ).rejects.toThrow(/Endereço/);
  });

  it("frete indisponível para CEP sem tarifa → erro", async () => {
    await asRole(USER_A);
    const p1 = await productId("p1");
    await expect(
      db.query<Record<string, unknown>>(`select create_order($1::jsonb, $2::jsonb, '30000000', null)`, [
        JSON.stringify([{ product_id: p1, quantity: 1 }]),
        JSON.stringify({ recipient: "A", street: "Rua X", street_number: "1", city: "BH", state: "MG" }),
      ]),
    ).rejects.toThrow(/Frete indisponível/);
  });
});

describe("visibilidade de pedidos", () => {
  it("dono vê o seu pedido; outro cliente não vê; staff vê todos", async () => {
    await asRole(USER_A);
    const mine = await db.query<{ c: number }>(`select count(*)::int as c from orders`);
    expect(mine.rows[0].c).toBeGreaterThan(0);

    await asRole(USER_B);
    const others = await db.query<{ c: number }>(`select count(*)::int as c from orders`);
    expect(others.rows[0].c).toBe(0);

    await asRole(STAFF);
    const all = await db.query<{ c: number }>(`select count(*)::int as c from orders`);
    expect(all.rows[0].c).toBe(mine.rows[0].c);
  });

  it("itens do pedido seguem a visibilidade do pedido", async () => {
    await asRole(USER_B);
    const r = await db.query<{ c: number }>(`select count(*)::int as c from order_items`);
    expect(r.rows[0].c).toBe(0);

    await asRole(USER_A);
    const mine = await db.query<{ c: number }>(`select count(*)::int as c from order_items`);
    expect(mine.rows[0].c).toBe(1);
  });

  it("cliente não lista cupons (staff sim)", async () => {
    await asRole(USER_A);
    const user = await db.query<{ c: number }>(`select count(*)::int as c from coupons`);
    expect(user.rows[0].c).toBe(0);

    await asRole(STAFF);
    const staff = await db.query<{ c: number }>(`select count(*)::int as c from coupons`);
    expect(staff.rows[0].c).toBe(4);
  });
});
