-- Acceso para tiendas: cada emprendimiento tiene su cuenta y maneja solo lo suyo
-- (productos, perfil y pedidos). El admin aprueba las tiendas nuevas.
--
-- No borra productos, emprendimientos ni pedidos. Va todo en una transacción: si
-- algo falla, no queda nada a medias.

begin;

-- ---------------------------------------------------------------------------
-- 1. Estado de cada tienda y quién la maneja
-- ---------------------------------------------------------------------------

-- Las que ya existen quedan aprobadas; las que se registren nacen "pending".
alter table ventures add column status text not null default 'approved'
  constraint ventures_status_check check (status in ('pending', 'approved', 'suspended'));
alter table ventures alter column status set default 'pending';

-- Va en tabla aparte (y no como columna de ventures, que es pública) para no
-- exponer qué cuenta maneja cada tienda. Una cuenta maneja una sola tienda.
create table venture_members (
  user_id uuid primary key references auth.users (id) on delete cascade,
  venture_id uuid not null references ventures (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index venture_members_venture_id_idx on venture_members (venture_id);

alter table venture_members enable row level security;

-- Sin políticas de escritura: solo la cambian las funciones de más abajo.
create policy "Members can see their own membership"
  on venture_members for select
  to authenticated
  using ((select auth.uid()) = user_id);

create function public.my_venture_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select venture_id from public.venture_members where user_id = (select auth.uid());
$$;

revoke execute on function public.my_venture_id() from public, anon;
grant execute on function public.my_venture_id() to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Los productos propios pasan a tener tienda
-- ---------------------------------------------------------------------------

-- El nombre, la historia y la foto se cambian después en /tienda/perfil. Sin
-- WhatsApp, los pedidos siguen llegando al número de STORE_WHATSAPP.
insert into ventures (slug, name, tagline, story, status)
values (
  'universitystore',
  'UniversityStore',
  'Los productos propios de la tienda.',
  '',
  'approved'
)
on conflict (slug) do nothing;

update products
  set venture_id = (select id from ventures where slug = 'universitystore')
  where venture_id is null;

insert into venture_members (user_id, venture_id)
select a.user_id, v.id
from admins a
cross join ventures v
where v.slug = 'universitystore'
on conflict (user_id) do nothing;

-- Desde ahora todo producto tiene tienda, y una tienda con productos no se borra.
alter table products alter column venture_id set not null;
alter table products drop constraint products_venture_id_fkey;
alter table products add constraint products_venture_id_fkey
  foreign key (venture_id) references ventures (id) on delete restrict;

-- ---------------------------------------------------------------------------
-- 3. Quién ve y quién escribe el catálogo
-- ---------------------------------------------------------------------------

drop policy "Ventures are publicly readable" on ventures;
drop policy "Admins can insert ventures" on ventures;
drop policy "Admins can update ventures" on ventures;
drop policy "Admins can delete ventures" on ventures;

create policy "Approved ventures are publicly readable"
  on ventures for select
  to anon, authenticated
  using (status = 'approved');

create policy "Members can read their venture"
  on ventures for select
  to authenticated
  using (id = (select public.my_venture_id()));

create policy "Admins can read all ventures"
  on ventures for select
  to authenticated
  using ((select public.is_admin()));

create policy "Members can update their venture"
  on ventures for update
  to authenticated
  using (id = (select public.my_venture_id()))
  with check (id = (select public.my_venture_id()));

-- Solo las columnas del perfil: una tienda no puede aprobarse sola ni cambiar su
-- dirección (slug). Crear y cambiar de estado va por las funciones de abajo.
revoke insert, update, delete, truncate on ventures from anon, authenticated;
grant update (name, tagline, story, image_url, image_credit, instagram, whatsapp)
  on ventures to authenticated;

drop policy "Products are publicly readable" on products;
drop policy "Admins can insert products" on products;
drop policy "Admins can update products" on products;
drop policy "Admins can delete products" on products;

create policy "Products of approved ventures are publicly readable"
  on products for select
  to anon, authenticated
  using (
    exists (
      select 1 from ventures
      where ventures.id = products.venture_id and ventures.status = 'approved'
    )
  );

create policy "Members can read their products"
  on products for select
  to authenticated
  using (venture_id = (select public.my_venture_id()));

create policy "Admins can read all products"
  on products for select
  to authenticated
  using ((select public.is_admin()));

create policy "Members can insert their products"
  on products for insert
  to authenticated
  with check (venture_id = (select public.my_venture_id()));

create policy "Members can update their products"
  on products for update
  to authenticated
  using (venture_id = (select public.my_venture_id()))
  with check (venture_id = (select public.my_venture_id()));

create policy "Members can delete their products"
  on products for delete
  to authenticated
  using (venture_id = (select public.my_venture_id()));

-- Ahora escribe cualquier tienda, no solo el admin: la base también valida.
-- "not valid" revisa lo nuevo sin tocar lo que ya está cargado.
alter table products add constraint products_price_positive check (price > 0) not valid;
alter table products add constraint products_stock_not_negative check (stock >= 0) not valid;
alter table products add constraint products_currency_cop check (currency = 'COP') not valid;

-- Fotos: cada tienda sube solo a su carpeta, catalog/<id de la tienda>/...
drop policy "Admins can upload catalog images" on storage.objects;
drop policy "Admins can update catalog images" on storage.objects;
drop policy "Admins can delete catalog images" on storage.objects;

create policy "Members can upload their catalog images"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'catalog'
    and (storage.foldername(name))[1] = (select public.my_venture_id())::text
  );

create policy "Members can update their catalog images"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'catalog'
    and (storage.foldername(name))[1] = (select public.my_venture_id())::text
  )
  with check (
    bucket_id = 'catalog'
    and (storage.foldername(name))[1] = (select public.my_venture_id())::text
  );

create policy "Members can delete their catalog images"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'catalog'
    and (storage.foldername(name))[1] = (select public.my_venture_id())::text
  );

-- ---------------------------------------------------------------------------
-- 4. Registrar, aprobar y vincular tiendas
-- ---------------------------------------------------------------------------

-- Crea la tienda (en revisión) y la vincula a quien la registra, todo junto.
create function public.register_venture(
  p_name text,
  p_slug text,
  p_tagline text,
  p_whatsapp text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := (select auth.uid());
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Tienes que ingresar';
  end if;
  if coalesce(trim(p_name), '') = '' or coalesce(p_slug, '') !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
     or coalesce(trim(p_tagline), '') = '' or p_whatsapp is null then
    raise exception 'Faltan datos de la tienda';
  end if;
  if exists (select 1 from public.venture_members where user_id = v_user) then
    raise exception 'Esta cuenta ya tiene una tienda';
  end if;

  insert into public.ventures (slug, name, tagline, story, whatsapp, status)
  values (p_slug, left(trim(p_name), 80), left(trim(p_tagline), 160), '', p_whatsapp, 'pending')
  returning id into v_id;

  insert into public.venture_members (user_id, venture_id) values (v_user, v_id);
  return v_id;
end;
$$;

revoke execute on function public.register_venture(text, text, text, text) from public, anon;
grant execute on function public.register_venture(text, text, text, text) to authenticated;

create function public.set_venture_status(p_venture_id uuid, p_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar el estado de una tienda';
  end if;
  if p_status is null or p_status not in ('approved', 'suspended') then
    raise exception 'Estado inválido';
  end if;

  update public.ventures set status = p_status where id = p_venture_id;
  if not found then
    raise exception 'Tienda no encontrada';
  end if;
end;
$$;

revoke execute on function public.set_venture_status(uuid, text) from public, anon;
grant execute on function public.set_venture_status(uuid, text) to authenticated;

-- Para las tiendas que se cargaron antes de que existieran las cuentas: le da la
-- tienda a una cuenta ya creada. Si esa cuenta ya maneja otra, no hace nada.
create function public.link_venture_owner(p_venture_id uuid, p_email text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid;
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede vincular cuentas';
  end if;

  select id into v_user from auth.users where lower(email) = lower(trim(p_email));
  if v_user is null then
    raise exception 'No hay una cuenta con ese correo';
  end if;
  if exists (select 1 from public.venture_members where user_id = v_user) then
    raise exception 'Esa cuenta ya tiene una tienda';
  end if;
  if exists (select 1 from public.venture_members where venture_id = p_venture_id) then
    raise exception 'Esa tienda ya tiene una cuenta';
  end if;

  insert into public.venture_members (user_id, venture_id) values (v_user, p_venture_id);
end;
$$;

revoke execute on function public.link_venture_owner(uuid, text) from public, anon;
grant execute on function public.link_venture_owner(uuid, text) to authenticated;

-- Para el panel del admin: qué tiendas ya tienen cuenta, y con qué correo.
create function public.venture_owners()
returns table (venture_id uuid, email text)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede ver las cuentas';
  end if;
  return query
    select m.venture_id, u.email::text
    from public.venture_members m
    join auth.users u on u.id = m.user_id
    order by m.created_at;
end;
$$;

revoke execute on function public.venture_owners() from public, anon;
grant execute on function public.venture_owners() to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Un pedido por tienda
-- ---------------------------------------------------------------------------

-- null = pedido viejo con productos de varias tiendas: lo maneja solo el admin.
alter table orders add column venture_id uuid references ventures (id) on delete set null;

update orders o
set venture_id = single.venture_id
from (
  -- Solo los pedidos en que se conoce la tienda de todos los productos y es la misma.
  select oi.order_id, min(p.venture_id::text)::uuid as venture_id
  from order_items oi
  left join products p on p.id = oi.product_id
  group by oi.order_id
  having count(distinct p.venture_id) = 1 and count(*) = count(p.venture_id)
) as single
where single.order_id = o.id;

create index orders_venture_id_created_at_idx on orders (venture_id, created_at desc);

create policy "Members can read orders of their venture"
  on orders for select
  to authenticated
  using (venture_id = (select public.my_venture_id()));

create policy "Members can read order items of their venture"
  on order_items for select
  to authenticated
  using (
    exists (
      select 1 from orders
      where orders.id = order_items.order_id
        and orders.venture_id = (select public.my_venture_id())
    )
  );

-- Igual que antes, pero solo acepta productos de tiendas aprobadas (esta función
-- corre con la secret key, que no pasa por las políticas de arriba).
create or replace function create_pending_order(
  p_user_id uuid,
  p_customer_email text,
  p_items jsonb
) returns table (order_id uuid, amount_total numeric, currency text)
language plpgsql
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_order_id uuid;
  v_cart jsonb;
  v_currency text;
  v_total numeric;
  v_requested int;
  v_found int;
  v_currencies int;
  v_ventures int;
  v_venture_id uuid;
begin
  -- Agrupa por producto por si el mismo id viene repetido.
  select coalesce(jsonb_agg(jsonb_build_object('product_id', product_id, 'quantity', quantity)), '[]')
    into v_cart
  from (
    select (item ->> 'product_id')::uuid as product_id,
           sum((item ->> 'quantity')::integer) as quantity
    from jsonb_array_elements(p_items) as item
    group by 1
  ) as grouped;

  if exists (
    select 1 from jsonb_to_recordset(v_cart) as c(product_id uuid, quantity int)
    where c.quantity is null or c.quantity <= 0
  ) then
    raise exception 'Cantidad inválida';
  end if;

  select jsonb_array_length(v_cart) into v_requested;
  select count(*), count(distinct p.currency), min(p.currency), sum(p.price * c.quantity),
         count(distinct p.venture_id), min(p.venture_id::text)::uuid
    into v_found, v_currencies, v_currency, v_total, v_ventures, v_venture_id
  from jsonb_to_recordset(v_cart) as c(product_id uuid, quantity int)
  join public.products p on p.id = c.product_id
  join public.ventures v on v.id = p.venture_id and v.status = 'approved';

  if v_requested = 0 or v_found <> v_requested then
    raise exception 'Algún producto del carrito ya no existe';
  end if;
  if v_currencies <> 1 then
    raise exception 'El carrito mezcla monedas';
  end if;

  insert into public.orders (user_id, amount_total, currency, customer_email, venture_id)
  values (
    p_user_id, v_total, v_currency, p_customer_email,
    case when v_ventures = 1 then v_venture_id end
  )
  returning id into v_order_id;

  insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
  select v_order_id, p.id, p.name, p.price, c.quantity
  from jsonb_to_recordset(v_cart) as c(product_id uuid, quantity int)
  join public.products p on p.id = c.product_id;

  return query select v_order_id, v_total, v_currency;
end;
$$;

-- Parte el carrito en un pedido por tienda. Va todo en la misma transacción: si un
-- producto falla, no se registra ninguno. create_whatsapp_order (en singular)
-- queda solo para la versión anterior de la página.
create function create_whatsapp_orders(
  p_user_id uuid,
  p_customer_email text,
  p_items jsonb
) returns table (order_id uuid, venture_id uuid, amount_total numeric, currency text)
language plpgsql
set search_path = ''
as $$
#variable_conflict use_column
declare
  v_group record;
  v_order record;
begin
  if exists (
    select 1
    from jsonb_array_elements(p_items) as item
    left join public.products p on p.id = (item ->> 'product_id')::uuid
    where p.id is null
  ) or jsonb_array_length(p_items) = 0 then
    raise exception 'Algún producto del carrito ya no existe';
  end if;

  for v_group in
    select p.venture_id as id, jsonb_agg(item) as items
    from jsonb_array_elements(p_items) as item
    join public.products p on p.id = (item ->> 'product_id')::uuid
    group by p.venture_id
  loop
    select * into v_order
    from public.create_whatsapp_order(p_user_id, p_customer_email, v_group.items);

    order_id := v_order.order_id;
    venture_id := v_group.id;
    amount_total := v_order.amount_total;
    currency := v_order.currency;
    return next;
  end loop;
end;
$$;

revoke execute on function create_whatsapp_orders(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function create_whatsapp_orders(uuid, text, jsonb) to service_role;

-- Igual que antes, pero ahora también puede la tienda dueña del pedido.
create or replace function public.set_order_status(p_order_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current text;
  v_venture uuid;
  v_allowed boolean;
begin
  select status, venture_id into v_current, v_venture
  from public.orders where id = p_order_id for update;

  -- Mismo error si no existe o si es de otra tienda: no revela pedidos ajenos.
  if v_current is null
     or not (public.is_admin() or coalesce(v_venture = public.my_venture_id(), false)) then
    raise exception 'Pedido % no encontrado', p_order_id;
  end if;

  if v_current = p_status then
    return v_current;
  end if;

  v_allowed := case v_current
    when 'requested' then p_status in ('confirmed', 'cancelled')
    when 'confirmed' then p_status in ('delivered', 'cancelled')
    when 'paid' then p_status = 'delivered'
    else false
  end;

  if v_allowed is not true then
    raise exception 'No se puede pasar un pedido de % a %', v_current, p_status;
  end if;

  if v_current = 'requested' and p_status = 'confirmed' then
    update public.products p
    set stock = greatest(p.stock - oi.quantity, 0)
    from (
      select product_id, sum(quantity) as quantity
      from public.order_items
      where order_id = p_order_id and product_id is not null
      group by 1
    ) as oi
    where p.id = oi.product_id
      and not p.made_to_order;
  elsif v_current = 'confirmed' and p_status = 'cancelled' then
    update public.products p
    set stock = p.stock + oi.quantity
    from (
      select product_id, sum(quantity) as quantity
      from public.order_items
      where order_id = p_order_id and product_id is not null
      group by 1
    ) as oi
    where p.id = oi.product_id
      and not p.made_to_order;
  end if;

  update public.orders
  set status = p_status, updated_at = now()
  where id = p_order_id;

  return p_status;
end;
$$;

commit;
