import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";
import useAccountRecords from "../../hooks/useAccountRecords";
import { formatValue } from "../../../../shared/feature-contract";
import Icon from "../../components/Icon";
export default function SellerDashboard() {
  const { user } = useAuth();
  const { data, error, reload } = useAccountRecords([
    `/seller/${user?.id}/stats`,
  ]);
  return (
    <main className="pt-28 p-6 max-w-4xl mx-auto space-y-6">
      <h1 className="font-display-lg text-3xl">Your seller dashboard</h1>
      {error && (
        <p role="alert">
          {error} <button onClick={reload}>Retry</button>
        </p>
      )}
      {!data && !error && <p>Loading dashboard...</p>}
      {data && (
        <dl className="dashboard-stats">
          <div>
            <dt>Paid order revenue</dt>
            <dd>{formatValue(data[0].totalRevenue, "money")}</dd>
          </div>
          <div>
            <dt>Active orders</dt>
            <dd>{data[0].activeOrders}</dd>
          </div>
          <div>
            <dt>Your listings</dt>
            <dd>{data[0].totalProducts}</dd>
          </div>
        </dl>
      )}
      <nav className="account-links" aria-label="Seller workspace">
        {[
          ["/seller/orders", "Manage orders"],
          ["/seller/inventory", "Your inventory"],
          ["/seller/kyc", "Verification & KYC"],
          ["/wallet", "Your wallet"],
          ["/request-payout", "Request a payout"],
        ].map(([to, label]) => (
          <Link to={to} key={to}>
            {label}
            <Icon name="arrow" size={17} />
          </Link>
        ))}
      </nav>
    </main>
  );
}
