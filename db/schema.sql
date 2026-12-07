-- Plain Postgres (works on Neon). Access control is enforced server-side in code, not by row-level security.
create table users(id uuid primary key default gen_random_uuid(),email text unique not null,password_hash text not null,display_name text,is_admin bool default false,created_at timestamptz default now());
create table categories(id uuid primary key default gen_random_uuid(),slug text unique not null,name text not null,description text,coming_soon bool default false);
create table products(id uuid primary key default gen_random_uuid(),category_id uuid references categories,slug text unique not null,title text not null,description text,tool text,
 prompt_price_cents int not null default 100,tutorial_price_cents int not null default 500,preview_key text,published bool default false,created_at timestamptz default now());
create table product_files(id uuid primary key default gen_random_uuid(),product_id uuid references products on delete cascade,tier text check(tier in('prompt','tutorial')),r2_key text not null); -- private R2 bucket
create table bundles(id uuid primary key default gen_random_uuid(),name text,price_cents int not null,published bool default false);
create table bundle_items(bundle_id uuid references bundles on delete cascade,product_id uuid references products,tier text,primary key(bundle_id,product_id,tier));
create table orders(id uuid primary key default gen_random_uuid(),user_id uuid references users,stripe_session_id text unique,status text default 'pending',total_cents int,created_at timestamptz default now());
create table purchases(id uuid primary key default gen_random_uuid(),order_id uuid references orders,user_id uuid references users,product_id uuid references products,tier text,revoked bool default false,unique(user_id,product_id,tier));
create table stripe_events(id text primary key,received_at timestamptz default now()); -- webhook idempotency
