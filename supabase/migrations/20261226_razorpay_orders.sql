-- Store Supabase Auth UUIDs in the orders table.
alter table public.orders
  add column if not exists creation_id bigint,
  add column if not exists buyer_email text,
  add column if not exists amount numeric,
  add column if not exists type text,
  add column if not exists upi_id text,
  add column if not exists status text;

alter table public.orders
  add column if not exists user_id uuid;

alter table public.orders
  alter column user_id type uuid
  using (
    case
      when btrim(user_id::text) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$'
        then btrim(user_id::text)::uuid
      else null
    end
  );

alter table public.orders
  add column if not exists razorpay_order_id text,
  add column if not exists razorpay_payment_id text,
  add column if not exists paid_at timestamptz;

create unique index if not exists orders_razorpay_payment_id_key
  on public.orders (razorpay_payment_id)
  where razorpay_payment_id is not null;

create unique index if not exists orders_razorpay_order_id_key
  on public.orders (razorpay_order_id)
  where razorpay_order_id is not null;

alter table public.orders enable row level security;

drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own paid orders" on public.orders;
create policy "Users can insert their own paid orders"
  on public.orders
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own paid orders" on public.orders;
create policy "Users can update their own paid orders"
  on public.orders
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
