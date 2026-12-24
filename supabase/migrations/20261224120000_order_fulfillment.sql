-- Seguimiento de pedidos desde el panel /admin.
-- Un pedido por WhatsApp nace "requested"; el admin lo pasa a "confirmed"
-- cuando se acordó pago y entrega, y después a "delivered" o "cancelled".
-- Un pedido pagado en línea ("paid") solo puede pasar a "delivered".

alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check
  check (status in ('pending', 'requested', 'confirmed', 'paid', 'delivered', 'cancelled', 'failed', 'refunded'));

-- Los admins ven todos los pedidos (los usuarios siguen viendo solo los suyos).
create policy "Admins can read all orders"
  on orders for select
  to authenticated
  using ((select public.is_admin()));

create policy "Admins can read all order items"
  on order_items for select
  to authenticated
  using ((select public.is_admin()));

create index orders_status_created_at_idx on orders (status, created_at desc);

-- Cambia el estado de un pedido respetando el flujo y ajusta el stock:
--   requested → confirmed  descuenta stock (lo que no es por encargo)
--   confirmed → cancelled  lo repone
-- Solo admins. Devuelve el estado final.
create function public.set_order_status(p_order_id uuid, p_status text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_current text;
  v_allowed boolean;
begin
  if not public.is_admin() then
    raise exception 'Solo un administrador puede cambiar pedidos';
  end if;

  select status into v_current from public.orders where id = p_order_id for update;
  if not found then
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

  if not v_allowed then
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

revoke execute on function public.set_order_status(uuid, text) from public, anon;
grant execute on function public.set_order_status(uuid, text) to authenticated;
