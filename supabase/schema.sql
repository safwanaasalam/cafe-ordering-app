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

-- Atomic order creation: inserts order, order_items, and initial Placed history in one transaction
create or replace function create_order_with_items(
  p_public_ref text,
  p_customer_name text,
  p_customer_phone text,
  p_order_type text,
  p_delivery_address text,
  p_delivery_pincode text,
  p_subtotal numeric,
  p_delivery_fee numeric,
  p_total numeric,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
begin
  insert into orders (
    public_ref,
    customer_name,
    customer_phone,
    order_type,
    delivery_address,
    delivery_pincode,
    subtotal,
    delivery_fee,
    total,
    status
  )
  values (
    p_public_ref,
    p_customer_name,
    p_customer_phone,
    p_order_type,
    p_delivery_address,
    p_delivery_pincode,
    p_subtotal,
    p_delivery_fee,
    p_total,
    'Placed'
  )
  returning id into v_order_id;

  insert into order_items (
    order_id,
    menu_item_id,
    item_name,
    unit_price,
    quantity
  )
  select
    v_order_id,
    (item->>'menu_item_id')::uuid,
    item->>'item_name',
    (item->>'unit_price')::numeric(8,2),
    (item->>'quantity')::int
  from jsonb_array_elements(p_items) as item;

  insert into order_status_history (
    order_id,
    status,
    changed_by_label
  )
  values (
    v_order_id,
    'Placed',
    'Customer'
  );

  return v_order_id;
end;
$$;

revoke all on function create_order_with_items(
  text, text, text, text, text, text, numeric, numeric, numeric, jsonb
) from public, anon, authenticated;

grant execute on function create_order_with_items(
  text, text, text, text, text, text, numeric, numeric, numeric, jsonb
) to service_role;

-- Atomic status transition: checks expected status (and optionally unpaid), updates order, and inserts history in one transaction
create or replace function update_order_status_with_history(
  p_order_id uuid,
  p_expected_status text,
  p_new_status text,
  p_changed_by uuid,
  p_changed_by_label text,
  p_payment_status text default null,
  p_require_unpaid boolean default false
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_updated_id uuid;
begin
  update orders
  set
    status = p_new_status,
    payment_status = case
      when p_new_status = 'Cancelled' and payment_status = 'paid' then 'refund_pending'
      else coalesce(p_payment_status, payment_status)
    end
  where id = p_order_id
    and status = p_expected_status
    and (not p_require_unpaid or payment_status <> 'paid')
  returning id into v_updated_id;

  if v_updated_id is null then
    raise exception 'Order status conflict' using errcode = 'P0002';
  end if;

  insert into order_status_history (
    order_id,
    status,
    changed_by,
    changed_by_label
  )
  values (
    p_order_id,
    p_new_status,
    p_changed_by,
    p_changed_by_label
  );
end;
$$;

revoke all on function update_order_status_with_history(
  uuid, text, text, uuid, text, text, boolean
) from public, anon, authenticated;

grant execute on function update_order_status_with_history(
  uuid, text, text, uuid, text, text, boolean
) to service_role;