drop table if exists order_items cascade;
drop table if exists orders cascade;
drop table if exists products cascade;

create table products (
  id          bigint generated always as identity primary key,
  sku         text          not null unique,
  name        text          not null,
  category    text          not null,
  team        text,
  description text,
  price       numeric(10,2) not null check (price >= 0),
  stock       integer       not null default 0 check (stock >= 0),
  featured    boolean       not null default false,
  image_url   text,
  created_at  timestamptz   not null default now()
);

create table orders (
  id             bigint generated always as identity primary key,
  token          uuid          not null default gen_random_uuid(),
  customer_name  text          not null,
  customer_email text          not null,
  subtotal       numeric(10,2) not null default 0,
  shipping       numeric(10,2) not null default 0,
  total          numeric(10,2) not null default 0,
  created_at     timestamptz   not null default now()
);

create table order_items (
  id         bigint generated always as identity primary key,
  order_id   bigint        not null references orders(id) on delete cascade,
  product_id bigint        not null references products(id),
  quantity   integer       not null check (quantity > 0),
  unit_price numeric(10,2) not null,
  line_total numeric(10,2) not null
);

alter table products    enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;

create policy "anyone may read products"
  on products for select to anon using (true);

grant select on products to anon;
