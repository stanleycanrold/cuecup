import Link from "next/link";

export default function NotFound() {
  return (
    <div className="page">
      <h1>That page is not on CueCup</h1>
      <div className="empty">
        The product or page you opened is not in this shop.
        <br />
        <br />
        <Link className="btn" style={{ maxWidth: 260, margin: "0 auto" }} href="/">
          Back to shopping
        </Link>
      </div>
    </div>
  );
}
