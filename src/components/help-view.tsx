import Link from "next/link";

export function HelpView() {
  return (
    <div className="page pp" style={{ margin: "0 auto" }}>
      <h1 style={{ marginTop: 0 }}>Help me order</h1>
      <h2>Delivery in Nairobi</h2>
      <p>Check the delivery fee in your cart. Each shop sets its own fee. Enter your area and street at checkout.</p>
      <h2>Payment</h2>
      <p>Pay the shop directly by cash or M-Pesa on arrival. CueCup does not collect payment or ask for your PIN.</p>
      <h2>Track your order</h2>
      <p>Open your orders to see updates from the shop. Once the shop marks your order delivered, open it and confirm payment after paying.</p>
      <Link className="btn ghost" href="/orders">My orders</Link>
      <Link className="btn" href="/">
        Back to shopping
      </Link>
    </div>
  );
}
