"use client";
import Link from "next/link";
import { Plus, Wallet, ShoppingBag, Users, Utensils } from "lucide-react";
import { useAdmin, active } from "./shell";
export default function Overview() {
  const { orders, menu, report } = useAdmin();
  const pending = orders.filter(active);
  return (
    <>
      <div className="heading">
        <div>
          <h1>Overview</h1>
          <p>Sales and kitchen activity across all orders.</p>
        </div>
        <Link className="primary" href="/admin/menu/new">
          <Plus size={18} />
          Add menu item
        </Link>
      </div>
      <div className="stats">
        {(
          [
            ["Total sales", "Rs. " + report.sales.toLocaleString(), Wallet],
            ["Active orders", pending.length, ShoppingBag],
            ["Customers", report.customers, Users],
            [
              "Available items",
              menu.items.length - menu.disabled.length,
              Utensils,
            ],
          ] as const
        ).map(([title, count, Icon]) => (
          <div key={title} className="box">
            <Icon size={20} />
            <p>{title}</p>
            <h2>{count}</h2>
          </div>
        ))}
      </div>
      <div className="overview">
        <div className="box">
          <div className="between">
            <h2>Active orders</h2>
            <Link href="/admin/orders">View orders →</Link>
          </div>
          {!pending.length && (
            <div className="quiet">
              <ShoppingBag />
              <h2>No active orders</h2>
              <p>New orders will appear here automatically.</p>
            </div>
          )}
          {pending.slice(0, 6).map((o) => (
            <div key={o.id} className="line">
              <div>
                <b>{o.name}</b>
                <p>
                  {o.mode} · Rs. {o.total}
                </p>
              </div>
              <span className="badge">{o.status}</span>
            </div>
          ))}
        </div>
        <div className="box">
          <div className="between">
            <h2>Menu picks</h2>
            <Link href="/admin/menu">Manage →</Link>
          </div>
          {menu.profiles.map(
            (p, i) =>
              p.featured && (
                <Link href={"/admin/menu/" + i} key={i} className="line">
                  <img src={p.image} alt="" />
                  <div>
                    {p.name}
                    <p>Rs. {menu.items[i][2]}</p>
                  </div>
                </Link>
              ),
          )}
          {!menu.profiles.some((p) => p.featured) && (
            <p>Feature an item to show it here.</p>
          )}
        </div>
      </div>
    </>
  );
}
