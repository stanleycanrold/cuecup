import Link from "next/link";

export function HelpView() {
  return (
    <div className="page pp" style={{ margin: "0 auto" }}>
      <h1 style={{ marginTop: 0 }}>Help me order</h1>
      <p>
        Message us on WhatsApp and we&apos;ll help you pick and place your order. Money is held until your
        order arrives, and you can pay by M-Pesa or cash on delivery.
      </p>
      <Link className="btn" href="/">
        Back to shopping
      </Link>
    </div>
  );
}
