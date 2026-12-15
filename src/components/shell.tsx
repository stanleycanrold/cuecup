"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useMobileLayout } from "@/lib/use-mobile-layout";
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

const subscribeHydration = () => () => {};

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const mobile = useMobileLayout();
  const searchParams = useSearchParams();
  const store = useStore();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const user = hydrated ? store.user : null;
  const count = hydrated ? store.count : 0;
  const { toast } = store;
  const [menuOpen, setMenuOpen] = useState(false);
  const category = searchParams.get("cat") || "All";
  const bare = pathname === "/signin";
  const checkout = pathname === "/checkout";
  const showTabs = !bare && !checkout;
  const showFab = pathname === "/" || pathname === "/search" || pathname === "/help";
  const tab =
    pathname === "/search"
      ? "discover"
      : pathname === "/post"
        ? "earn"
        : pathname === "/cart"
          ? "cart"
          : pathname === "/me" || pathname === "/orders" || pathname === "/signin"
            ? "me"
            : pathname === "/"
              ? "home"
              : "";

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
      <div id="top" data-screen={pathname === "/" ? "home" : pathname.startsWith("/product/") ? "product" : pathname.slice(1)}>
          <div className={bare ? "dtop bare" : checkout ? "dtop cktop" : pathname === "/search" ? "dtop find" : "dtop"}>
            <Link className="findback" href={checkout ? "/cart" : "/"} aria-label="Back">
              ‹
            </Link>
            {bare || checkout ? null : (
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
            )}
            <Logo />
            {checkout ? (
            <>
            <span className="ckword">Checkout</span>
            <span className="cksecure"><Icon name="lock" size={14} /> Secure</span>
            <Link className="ckhelp" href="/help">Help on WhatsApp</Link>
            </>
            ) : bare ? null : (
            <>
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
            <Link className={`dbox${pathname === "/post" ? " on" : ""}`} href="/post">
              <span style={{ color: "#d8f944" }}>Earn 10–15% per sale</span>
              <b>Post a video</b>
            </Link>
            <Link className={`dbox${pathname === "/shop" ? " on" : ""}`} href="/shop">
              <span>Reach more buyers</span>
              <b>Open a shop</b>
            </Link>
            <Link
              className={`sgn${pathname === "/signin" ? " on" : ""}`}
              href={mobile ? "/me" : user ? "/orders" : "/signin"}
              aria-label={mobile || user ? "Account" : "Sign in"}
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
            </>
            )}
          </div>
        </div>
        <div id="sub" className={pathname === "/" ? "landing" : pathname === "/search" ? "catalog" : undefined} hidden={pathname !== "/" && pathname !== "/search"}>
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
          </div>
        </div>
      <div id="app">
        <div key={pathname} className="view-in">
          {children}
        </div>
        {showTabs ? (
          <nav className="tab">
            <Link href="/" className={tab === "home" ? "on" : ""}>
              <em>
                <Icon name="home" />
              </em>
              Home
            </Link>
            <Link href="/search" className={tab === "discover" ? "on" : ""}>
              <em>
                <Icon name="compass" />
              </em>
              Discover
            </Link>
            <Link href="/post" className={`tabearn${tab === "earn" ? " on" : ""}`}>
              <em>+</em>
              Earn
            </Link>
            <Link href="/cart" className={tab === "cart" ? "on" : ""}>
              <em>
                <Icon name="cart" />
                {count > 0 ? <span className="nbadge">{count}</span> : null}
              </em>
              Cart
            </Link>
            <Link href="/me" className={tab === "me" ? "on" : ""}>
              <em>
                <Icon name="user" />
              </em>
              Me
            </Link>
          </nav>
        ) : null}
      </div>
      {bare ? null : (
      <footer className="foot">
        <Link href="/">CueCup · Nairobi</Link>
        <Link href="/help">Help & WhatsApp</Link>
        <Link href="/help">Terms</Link>
        <Link href="/help">Privacy</Link>
      </footer>
      )}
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
            <h3>Your account</h3>
            <MenuLink href={mobile ? "/me" : "/signin"} current={pathname === "/signin" || pathname === "/me"} icon="user" onClick={() => setMenuOpen(false)}>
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
