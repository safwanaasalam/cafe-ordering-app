create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null check (role in ('admin','delivery'))
);

create table menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text,
  price numeric(8,2) not null check (price >= 0),
  image_url text,
  is_active boolean not null default true,
  created_at timestamptz default now()
);

create table service_pincodes (
  pincode text primary key,
  area_name text
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  public_ref text unique not null,
  customer_name text not null,
  customer_phone text not null,
  order_type text not null check (order_type in ('pickup','delivery')),
  delivery_address text,
  delivery_pincode text,
  subtotal numeric(8,2) not null,
  delivery_fee numeric(8,2) not null default 0,
  total numeric(8,2) not null,
  status text not null default 'Placed',
  payment_status text not null default 'pending',
  assigned_to uuid references profiles(id),
  created_at timestamptz default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  menu_item_id uuid references menu_items(id),
  item_name text not null,
  unit_price numeric(8,2) not null,
  quantity int not null check (quantity > 0)
);

create table order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  status text not null,
  changed_by uuid references profiles(id),
  changed_by_label text,
  changed_at timestamptz default now()
);

alter table profiles enable row level security;
alter table menu_items enable row level security;
alter table service_pincodes enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_status_history enable row level security;

grant usage on schema public to service_role;
grant select, insert, update, delete on table
  profiles,
  menu_items,
  service_pincodes,
  orders,
  order_items,
  order_status_history
to service_role;