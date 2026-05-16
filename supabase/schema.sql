-- HighRiskIntel Pay — Supabase Schema
-- Run this in your Supabase SQL editor
-- Project: https://hmkwyrrihxrmdnqkkqyz.supabase.co

-- merchants table
create table if not exists merchants (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid unique not null default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  business_type text not null,
  wallet_address text not null,
  status text not null default 'active' check (status in ('active', 'pending', 'suspended')),
  is_active boolean default true,
  total_volume numeric default 0,
  created_at timestamptz not null default now()
);

-- transactions table
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references merchants(merchant_id) on delete cascade,
  amount numeric(12,2) not null,
  fee_amount numeric(12,2) not null default 0,
  fee_percent numeric default 5,
  currency text not null default 'USD',
  crypto_currency text not null default 'USDC',
  crypto_amount numeric(18,8) not null default 0,
  status text not null default 'pending' check (status in ('pending', 'completed', 'failed')),
  crossmint_order_id text,
  polygon_tx_hash text,
  polygon_tx_url text,
  customer_email text,
  customer_name text,
  created_at timestamptz not null default now()
);

create index if not exists transactions_merchant_id_idx on transactions(merchant_id);
create index if not exists transactions_status_idx on transactions(status);
create index if not exists transactions_created_at_idx on transactions(created_at desc);

-- Row Level Security
alter table merchants enable row level security;
alter table transactions enable row level security;

-- Allow service role full access (used in API routes with service role key)
create policy "service_role_merchants" on merchants for all using (true);
create policy "service_role_transactions" on transactions for all using (true);
