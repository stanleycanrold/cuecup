"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { usePreference } from "@/lib/preferences";
import { stages } from "@/lib/orders";
import { useStore } from "@/lib/store";
import { useMobileLayout } from "@/lib/use-mobile-layout";

type RowProps = { title: string; note: string; href?: string; children?: ReactNode };

function Row({ title, note, href, children }: RowProps) {
  const content = <><span><b>{title}</b><small>{note}</small></span><i aria-hidden="true" /></>;
  return href ? (
    <Link className="profile-row" href={href}>{content}</Link>
  ) : (
    <details>
      <summary className="profile-row">{content}</summary>
      <div className="profile-panel">{children}</div>
    </details>
  );
}

function Toggle({ title, note, checked, change }: {
  title: string; note: string; checked: boolean; change: (enabled: boolean) => void;
}) {
  return (
    <button className="profile-toggle" role="switch" aria-checked={checked} onClick={() => change(!checked)}>
      <span><b>{title}</b><small>{note}</small></span>
      <i aria-hidden="true" />
    </button>
  );
}

export function ProfileView() {
  const { products: PRODUCTS } = useStore();
  const { user, signOut, draft, setDraft, order, showToast } = useStore();
  const router = useRouter();
  const mobile = useMobileLayout();
  const [sw, language] = usePreference("cc-profile-sw");
  const [previews, setPreviews] = usePreference("cc-mobile-previews");
  const [alerts, setAlerts] = usePreference("cc-order-alerts", true);
  const [received] = usePreference("cc-sample-received");
  const [copied, setCopied] = useState(false);
  const t = (en: string, kis: string) => sw ? kis : en;

  if (mobile === null) return null;
  const name = user?.name.trim() || t("Guest", "Mgeni");
  const initials = name.split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
  const profileLink = "cuecup.co/" + name.split(/\s+/)[0].toLowerCase().replace(/[^a-z0-9]/g, "");
  const latest = user ? order : null;
  const product = PRODUCTS[latest?.items[0]?.i ?? (received ? 2 : 0)];
  const pending = latest?.pay === "M-Pesa" && !latest.paid;
  const status = latest?.stage != null ? stages[latest.stage] : latest
    ? pending ? t("Waiting for payment", "Inasubiri malipo") : t("Order placed", "Agizo limepokelewa")
    : received ? t("Being packed", "Inafungashwa") : t("Arriving today, 2–5 pm", "Inafika leo, saa 8–11 alasiri");
  const address = draft.addr;
  const separator = address.lastIndexOf(", ");
  const past = received ? 3 : 2;

  return (
    <main className="profile" lang={sw ? "sw" : "en"}>
      <div className="profile-head">
        <span className="profile-initials" aria-hidden="true">{initials}</span>
        <div>
          <h1>{name}</h1>
          {user ? <p>{user.phone} · Nairobi</p> : <Link href="/signin">{t("Sign in to CueCup", "Ingia CueCup")}</Link>}
          <div className="profile-roles">
            <span>{t("Creator", "Mtayarishi")}</span><span>{t("Buyer", "Mnunuzi")}</span>
          </div>
        </div>
      </div>

      <Link href="/orders" className="profile-track">
        <img src={product.img} alt="" />
        <span>
          <b>{status}</b>
          <small>{latest ? product.name : received ? t("Rose face serum", "Seramu ya uso") :
            t("Wireless headphones · rider on the way", "Hedifoni · msafirishaji yuko njiani")}</small>
        </span>
        <u>{t("Track", "Fuatilia")}</u>
      </Link>

      <div className="profile-group">
        <Row href="/orders" title={t("Your orders", "Maagizo yako")}
          note={t(`${latest ? 2 : 1} active · ${past} delivered`, `${latest ? 2 : 1} yanaendelea · ${past} yamefika`)} />
        <Row title={t("Earnings and links", "Mapato na viungo")} note={t("View earnings and your profile link", "Angalia mapato na kiungo chako")}>
          {user ? <>
            <p>{t("Earnings appear after a buyer confirms delivery.", "Mapato huonekana mnunuzi akithibitisha kupokea bidhaa.")}</p>
            <p>{profileLink}</p>
            <button onClick={async () => {
              try {
                await navigator.clipboard.writeText(profileLink);
                setCopied(true);
              } catch {
                showToast(t("Select the link above to copy it.", "Chagua kiungo hapo juu ili unakili."));
              }
            }}>{copied ? t("Copied", "Imenakiliwa") : t("Copy link", "Nakili kiungo")}</button>
          </> : <Link href="/signin">{t("Sign in", "Ingia")}</Link>}
        </Row>
        <Row href="/post" title={t("Post a video", "Chapisha video")} note={t("2 steps: product, then video", "Hatua 2: bidhaa, kisha video")} />
        <Row href="/shop" title={t("Sell on CueCup", "Uza kwenye CueCup")} note={t("Apply to open a shop", "Omba kufungua duka")} />
        <Row title={t("Addresses", "Anwani")} note={address || t("Set your delivery address", "Weka anwani yako ya usafirishaji")}>
          <form onSubmit={event => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const street = String(data.get("street")).trim();
            const area = String(data.get("area")).trim();
            if (!street || !area) return;
            setDraft({ addr: street + ", " + area });
            event.currentTarget.closest("details")?.removeAttribute("open");
            showToast(t("Address set for checkout", "Anwani imewekwa"));
          }}>
            <label>{t("Area / estate", "Mtaa")}<input required name="area" defaultValue={separator < 0 ? "" : address.slice(separator + 2)} /></label>
            <label>{t("Street, building, house no.", "Barabara, jengo, nambari ya nyumba")}<input required name="street" defaultValue={separator < 0 ? address : address.slice(0, separator)} /></label>
            <button>{t("Use for checkout", "Tumia anwani hii")}</button>
          </form>
        </Row>
        <Row href="/help" title={t("Help on WhatsApp", "Msaada wa WhatsApp")} note={t("Get help from the CueCup team", "Pata usaidizi kutoka CueCup")} />
        <Row title={t("Install CueCup on this phone", "Sakinisha CueCup kwenye simu hii")} note={t("Open from your home screen", "Fungua kutoka skrini ya mwanzo")}>
          {t("Open Share on iPhone or the browser menu on Android, then choose Add to Home Screen.", "Fungua Shiriki kwenye iPhone au menyu ya kivinjari kwenye Android, kisha uchague Ongeza kwenye skrini ya mwanzo.")}
        </Row>
      </div>

      <div className="profile-group profile-settings">
        <Toggle title={t("Play video previews on mobile data", "Cheza hakikisho kwa data ya simu")}
          note={t("Off saves data. Previews still play on Wi-Fi", "Zima kuokoa data. Wi-Fi itaendelea kutumika")}
          checked={previews} change={setPreviews} />
        <Toggle title={t("Order and earnings alerts", "Arifa za maagizo na mapato")}
          note={t("Alerts in CueCup on this phone", "Arifa za CueCup kwenye simu hii")}
          checked={alerts} change={setAlerts} />
        <div className="profile-language">
          <b>{t("Language", "Lugha")}</b>
          <div>
            <button aria-pressed={!sw} onClick={() => language(false)}>English</button>
            <button aria-pressed={sw} onClick={() => language(true)}>Kiswahili</button>
          </div>
        </div>
      </div>
      {user ? <button className="profile-exit" onClick={() => { signOut(); router.replace("/"); }}>{t("Sign out", "Ondoka")}</button>
        : <Link className="profile-exit" href="/signin">{t("Sign in", "Ingia")}</Link>}
    </main>
  );
}
