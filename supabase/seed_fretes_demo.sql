-- ============================================================
-- CYBER STORE — SEED DE FRETES (configuração inicial DEMO)
-- AVISO: tarifas de EXEMPLO para o fluxo funcionar em dev.
-- Edite no painel admin (Fretes) com os valores reais da loja.
-- Execute APÓS a migration 0005 (checkout).
-- ============================================================

insert into public.shipping_rates (cep_start, cep_end, base_cents, per_kg_cents, estimated_days) values
  ('01000000', '19999999', 1990, 390, 3),  -- SP (capital e interior) — exemplo
  ('20000000', '39999999', 2490, 490, 5),  -- RJ/ES/MG — exemplo
  ('40000000', '99999999', 2990, 590, 7);  -- Demais estados — exemplo
