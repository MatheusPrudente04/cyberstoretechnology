-- ============================================================
-- CYBER STORE — SEED DEMO (gerado por scripts/generate-seed.ts)
-- AVISO: dados de DESENVOLVIMENTO — NÃO usar em produção real.
-- Execute após as migrations 0001 e 0002 (docs/supabase-setup.md).
-- ============================================================

delete from public.product_variants;
delete from public.product_images;
delete from public.products;
delete from public.categories;

insert into public.categories (slug, name, description, position) values
  ('fones-de-ouvido', 'Fones de ouvido', 'Headphones over-ear, in-ear e sem fio.', 0),
  ('audio-caixas', 'Áudio e caixas de som', 'Caixas portáteis, bluetooth e home theater.', 1),
  ('acessorios-celular', 'Acessórios para celular', 'Capas, películas e suportes.', 2),
  ('informatica', 'Informática', 'Teclados, mouses e periféricos de escritório.', 3),
  ('perifericos-gamer', 'Periféricos gamer', 'Mouse, teclado e headset para jogos.', 4),
  ('smartwatches', 'Smartwatches', 'Relógios inteligentes e fitness.', 5),
  ('casa-inteligente', 'Casa inteligente', 'Automação, lâmpadas e sensores Wi-Fi.', 6),
  ('cabos-carregadores', 'Cabos e carregadores', 'USB-C, carregadores rápidos e cabos.', 7),
  ('armazenamento', 'Armazenamento', 'SSDs, cartões e HDDs.', 8),
  ('outros-eletronicos', 'Outros eletrônicos', 'Webcams, acessórios diversos.', 9)
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'fone-bluetooth-pro-x', 'Fone Bluetooth Pro X', 'Headphone over-ear com cancelamento de ruído ativo, 40h de bateria e áudio equilibrado para música e chamadas.', 'AudioTech', 'AT-FONE-PROX',
  c.id, 39990, 24000, 49990, 32, 280, 12,
  '{"Conectividade":"Bluetooth 5.3","Bateria":"40h","Cancelamento":"Ativo (ANC)","Driver":"40mm"}'::jsonb, true, true, true,
  '2026-09-10'::timestamptz
from public.categories c where c.slug = 'fones-de-ouvido'
on conflict (slug) do nothing;

insert into public.product_variants (product_id, option_name, option_value)
select id, 'Cor', 'Preto' from public.products where slug = 'fone-bluetooth-pro-x'
on conflict (product_id, option_name, option_value) do nothing;

insert into public.product_variants (product_id, option_name, option_value)
select id, 'Cor', 'Branco' from public.products where slug = 'fone-bluetooth-pro-x'
on conflict (product_id, option_name, option_value) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'headset-gamer-rgb-nexus', 'Headset Gamer RGB Nexus', 'Headset 7.1 com microfone removível, iluminação RGB e almofadas memory foam.', 'Nexus', 'NX-HS-RGB',
  c.id, 28990, 17000, null, 18, 340, 6,
  '{"Áudio":"7.1 Virtual","Microfone":"Removível","RGB":"Sim","Conector":"USB"}'::jsonb, true, false, true,
  '2026-10-02'::timestamptz
from public.categories c where c.slug = 'perifericos-gamer'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'caixa-som-portatil-boost', 'Caixa de Som Portátil Boost', 'Caixa bluetooth à prova d''água, 20W e 14h de reprodução para uso externo.', 'AudioTech', 'AT-BOOST-20',
  c.id, 21990, 13000, 25990, 25, 520, 12,
  '{"Potência":"20W","Bateria":"14h","Resistência":"IPX6","Conectividade":"Bluetooth 5.2"}'::jsonb, true, true, false,
  '2026-08-21'::timestamptz
from public.categories c where c.slug = 'audio-caixas'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'carregador-turbo-65w-voltmax', 'Carregador Turbo 65W', 'Carregador compacto GaN com 2 portas USB-C e 1 USB-A para notebooks e celulares.', 'VoltMax', 'VM-CHA-65',
  c.id, 14990, 8000, null, 60, 110, 12,
  '{"Tecnologia":"GaN","Saída":"65W","Portas":"2x USB-C, 1x USB-A"}'::jsonb, true, false, false,
  '2026-11-15'::timestamptz
from public.categories c where c.slug = 'cabos-carregadores'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'cabo-usb-c-2m-voltmax', 'Cabo USB-C 2m', 'Cabo com malha de nylon, suporte a 100W e dados de alta velocidade.', 'VoltMax', 'VM-CAB-2M',
  c.id, 4990, 2200, null, 120, 60, 6,
  '{"Comprimento":"2m","Potência":"100W","Revestimento":"Nylon"}'::jsonb, true, false, false,
  '2026-07-30'::timestamptz
from public.categories c where c.slug = 'cabos-carregadores'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'mousepad-xl-nexus', 'Mousepad XL Nexus', 'Tapete de mouse estendido 900x400mm com superfície lisa e base antiderrapante.', 'Nexus', 'NX-MP-XL',
  c.id, 8990, 4000, null, 40, 450, 3,
  '{"Dimensões":"900x400mm","Base":"Antiderrapante","Espessura":"4mm"}'::jsonb, true, false, false,
  '2026-09-18'::timestamptz
from public.categories c where c.slug = 'perifericos-gamer'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'smartwatch-fit-2-pulse', 'Smartwatch Fit 2', 'Relógio inteligente com monitor de batimentos, SpO2, GPS e 7 dias de bateria.', 'Pulse', 'PL-SW-FIT2',
  c.id, 34990, 21000, 39990, 22, 38, 12,
  '{"Tela":"1.8'''' AMOLED","Sensores":"Batimentos, SpO2","GPS":"Sim","Bateria":"7 dias"}'::jsonb, true, true, false,
  '2026-11-28'::timestamptz
from public.categories c where c.slug = 'smartwatches'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'teclado-mecanico-pro-computex', 'Teclado Mecânico Pro', 'Teclado mecânico compacto 75%, switch linear, retroiluminação e conexão USB-C.', 'ComputeX', 'CX-KB-PRO',
  c.id, 26990, 15000, null, 30, 720, 12,
  '{"Layout":"75%","Switch":"Linear","Iluminação":"RGB","Conector":"USB-C"}'::jsonb, true, false, true,
  '2026-10-20'::timestamptz
from public.categories c where c.slug = 'informatica'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'capa-premium-shellcase', 'Capa Premium', 'Capa rígida com bordas elevadas e acabamento emborrachado antideslizante.', 'ShellCase', 'SC-CAP-PRE',
  c.id, 3990, 1800, null, 90, 45, 3,
  '{"Material":"Policarbonato","Proteção":"Bordas elevadas","Acabamento":"Emborrachado"}'::jsonb, true, false, false,
  '2026-06-12'::timestamptz
from public.categories c where c.slug = 'acessorios-celular'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'lampada-smart-wifi-lumi', 'Lâmpada Smart Wi-Fi', 'Lâmpada RGB 9W com controle por app e assistentes de voz, 16 milhões de cores.', 'Lumi', 'LM-BULB-RGB',
  c.id, 5990, 2800, null, 50, 80, 12,
  '{"Potência":"9W","Cores":"16M","Controle":"App / Voz","Wi-Fi":"2.4GHz"}'::jsonb, true, false, false,
  '2026-11-05'::timestamptz
from public.categories c where c.slug = 'casa-inteligente'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'ssd-nvme-1tb-storemax', 'SSD NVMe 1TB', 'SSD M.2 2280 com leitura de 3500MB/s, ideal para notebooks e desktops.', 'StoreMax', 'SM-SSD-1T',
  c.id, 42990, 26000, 47990, 28, 8, 60,
  '{"Interface":"NVMe PCIe","Leitura":"3500MB/s","Formato":"M.2 2280","Capacidade":"1TB"}'::jsonb, true, true, false,
  '2026-09-01'::timestamptz
from public.categories c where c.slug = 'armazenamento'
on conflict (slug) do nothing;

insert into public.products
  (slug, name, description, brand, sku, category_id, price_cents, cost_cents,
   compare_at_cents, stock, weight_g, warranty_months, specs, active, featured,
   best_seller, created_at)
select
  'webcam-4k-visioncam', 'Webcam 4K VisionCam', 'Webcam 4K com autofoco, microfone estéreo e montagem universal.', 'VisionCam', 'VC-WC-4K',
  c.id, 31990, 19000, null, 16, 150, 12,
  '{"Resolução":"4K","Foco":"Automático","Microfone":"Estéreo","Conexão":"USB 2.0"}'::jsonb, true, false, false,
  '2026-10-11'::timestamptz
from public.categories c where c.slug = 'outros-eletronicos'
on conflict (slug) do nothing;

-- Fim do seed demo.
