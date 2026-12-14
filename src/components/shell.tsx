"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { HoverPreview } from "@/components/hover-preview";
import { Icon, Logo } from "@/components/icons";
import { PeekDialog } from "@/components/peek-dialog";
import { SearchBox } from "@/components/search-box";
import { CATS, searchHref } from "@/lib/catalog";
import { useStore } from "@/lib/store";

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { count, user, toast } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const category = searchParams.get("cat") || "All";
  const showTabs = pathname === "/" || pathname === "/search" || pathname === "/help";
  const showFab = showTabs;
  const tab =
    pathname === "/search" ? "search" : pathname === "/cart" ? "cart" : pathname === "/help" ? "help" : "home";

  useEffect(() => {
    const onScroll = () => document.documentElement.classList.toggle("sc", window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = () => {
      if (window.innerWidth >= 421) setMenuOpen(false);
    };
    window.addEventListener("resize", close);
    return () => window.removeEventListener("resize", close);
  }, []);

  return (
    <>
      <div id="top">
          <div className="dtop">
            <button
              type="button"
              className="mb"
              aria-label="Open menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
            >
              <Icon name="menu" size={24} />
            </button>
            <Logo />
            <span className="dl">
              Deliver to
              <br />
              <b>Nairobi</b>
            </span>
            <form
              className="grow"
              onSubmit={(event) => {
                event.preventDefault();
              }}
            >
              <SearchBox variant="header" />
            </form>
            <Link className="dbox" href="/help">
              <span style={{ color: "#d8f944" }}>Earn 10–15% per sale</span>
              <b>Post a video</b>
            </Link>
            <Link className="dbox" href="/help">
              <span>Reach more buyers</span>
              <b>Open a shop</b>
            </Link>
            <Link
              className={`sgn${pathname === "/signin" ? " on" : ""}`}
              href="/signin"
              aria-label={user ? "Account" : "Sign in"}
            >
              <Icon name="user" size={24} />
              <span>{user ? `Hi, ${user.name.split(" ")[0]}` : "Sign in"}</span>
            </Link>
            <Link
              className={`cartb${pathname === "/cart" || pathname === "/checkout" ? " on" : ""}`}
              href="/cart"
              aria-label={`Cart, ${count} items`}
            >
              <Icon name="cart" size={24} />
              <i className={`cc${count ? "" : " z"}`}>{count}</i>
              <span>Cart</span>
            </Link>
          </div>
        </div>
        <div id="sub">
          <div className="dcats">
            {CATS.map((item) => (
              <Link
                key={item}
                className={pathname === "/search" && category === item ? "on" : ""}
                href={searchHref(item)}
              >
                {item}
              </Link>
            ))}
            <Link
              className={`hot${pathname === "/search" && category === "Deals" ? " on" : ""}`}
              href="/search?cat=Deals"
            >
              Deals today
            </Link>
            <span className="sp" />
            <Link href="/help">Earn with CueCup</Link>
            <Link href="/help">Sell on CueCup</Link>
          </div>
        </div>
      <div id="app">
        {children}
        <footer className="foot">
          <div>
            <Logo />
            <p>Watch short creator videos, shop what you love and get it in 1–3 days across Nairobi.</p>
          </div>
          <div>
            <h4>Shop</h4>
            {CATS.slice(1).map((item) => (
              <Link key={item} href={searchHref(item)}>
                {item}
              </Link>
            ))}
          </div>
          <div>
            <h4>Earn & sell</h4>
            <Link href="/help">Start earning</Link>
            <Link href="/help">Sell on CueCup</Link>
          </div>
          <div>
            <h4>Support</h4>
            <Link href="/help">Help me order</Link>
            <Link href="/cart">Your cart</Link>
            <span>M-Pesa or cash on delivery</span>
          </div>
        </footer>
        {showTabs ? (
          <nav className="tab">
            <Link href="/" className={tab === "home" ? "on" : ""}>
              <em>
                <Icon name="home" />
              </em>
              Home
            </Link>
            <Link href="/search" className={tab === "search" ? "on" : ""}>
              <em>
                <Icon name="search" />
              </em>
              Search
            </Link>
            <Link href="/cart" className={tab === "cart" ? "on" : ""}>
              <em>
                <Icon name="cart" />
              </em>
              Cart · <span className="cc">{count}</span>
            </Link>
            <Link href="/help" className={tab === "help" ? "on" : ""}>
              <em>
                <Icon name="chat" />
              </em>
              Help
            </Link>
          </nav>
        ) : null}
      </div>
      <Link id="fab" href="/help" hidden={!showFab}>
        <Icon name="chat" size={18} /> Help me order
      </Link>
      <div id="toast" role="status" hidden={!toast}>
        {toast?.message}
        {toast?.cartLink ? <Link href="/cart">View cart</Link> : null}
      </div>
      <PeekDialog />
      <HoverPreview />
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogContent showCloseButton={false} className="menu-dialog">
          <DialogTitle className="sr">Menu</DialogTitle>
          <DialogDescription className="sr">CueCup navigation</DialogDescription>
          <div className="dnav">
            <div className="dh">
              <Logo />
              <button type="button" className="xb" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
                ✕
              </button>
            </div>
            <MenuLink href="/" current={pathname === "/"} icon="home" onClick={() => setMenuOpen(false)}>
              Home
            </MenuLink>
            <MenuLink
              href="/search"
              current={pathname === "/search" && category === "All"}
              icon="search"
              onClick={() => setMenuOpen(false)}
            >
              All products
            </MenuLink>
            <h3>Categories</h3>
            {CATS.slice(1).map((item) => (
              <MenuLink
                key={item}
                href={searchHref(item)}
                current={pathname === "/search" && category === item}
                onClick={() => setMenuOpen(false)}
              >
                {item}
              </MenuLink>
            ))}
            <MenuLink href="/search?cat=Deals" current={category === "Deals"} extra="dl2" onClick={() => setMenuOpen(false)}>
              Deals today
            </MenuLink>
            <h3>Earn & sell</h3>
            <MenuLink href="/help" onClick={() => setMenuOpen(false)}>
              Start earning
            </MenuLink>
            <MenuLink href="/help" onClick={() => setMenuOpen(false)}>
              Sell on CueCup
            </MenuLink>
            <h3>Your account</h3>
            <MenuLink href="/signin" current={pathname === "/signin"} icon="user" onClick={() => setMenuOpen(false)}>
              {user ? `Hi, ${user.name.split(" ")[0]}` : "Sign in"}
            </MenuLink>
            <MenuLink href="/cart" current={pathname === "/cart"} icon="cart" onClick={() => setMenuOpen(false)}>
              Cart · {count}
            </MenuLink>
            <MenuLink href="/help" current={pathname === "/help"} icon="chat" onClick={() => setMenuOpen(false)}>
              Help me order
            </MenuLink>
            <p className="dnote">
              Deliver to <b>Nairobi</b>
              <br />
              Pay by M-Pesa or cash on delivery
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function MenuLink({
  href,
  current,
  icon,
  extra = "",
  onClick,
  children,
}: {
  href: string;
  current?: boolean;
  icon?: string;
  extra?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Link className={`dli${current ? " on" : ""}${extra ? ` ${extra}` : ""}`} href={href} onClick={onClick}>
      {icon ? <Icon name={icon} /> : null}
      <span>{children}</span>
    </Link>
  );
}
