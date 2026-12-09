// Modified by LaborandoNet for Flowing Mind.
import { t } from "../../../i18n/registry";
import "../messages";
import { InstallButton } from "../../InstallButton";

const LINKS: { href: string; label: string }[] = [
  {
    href: "/notices.html",
    get label() {
      return t("about.thirdParty");
    },
  },
  {
    href: "https://github.com/LaborandoNet/flowing-mind",
    get label() {
      return t("about.source");
    },
  },
];

export function About({ onCheckForUpdates }: { onCheckForUpdates?: () => void }) {
  return (
    <div className="st-content">
      <section>
        <h2 className="st-section-title">{t("cmd.about")}</h2>
      </section>
      <div className="st-card" style={{ padding: 20 }}>
        <p className="st-prose">
          <strong>{t("about.appName")}</strong> is a local-first, offline mind-mapping studio — a
          self-hosted alternative to MindManager. Your maps live in your browser (IndexedDB) and on
          disk; there are no accounts, no servers, and no telemetry. Nothing leaves this device.
        </p>
        <p className="st-prose">
          It's <strong>format-agnostic</strong>: a single canonical model underneath, with importers
          and exporters for MindManager, Markdown, OPML, FreeMind, Mermaid, XMind and more — so your
          work is never locked in. Install it as a PWA to use it fully offline.
        </p>
        <p className="st-prose">{t("start.openSourceAndASibling")}</p>
      </div>

      <section>
        <h3 className="st-section-title" style={{ fontSize: 13, color: "var(--st-muted)" }}>
          Read &amp; reference
        </h3>
        <div className="st-card" style={{ padding: 16, marginTop: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
            {LINKS.map((l) => (
              <a
                key={l.href}
                className="st-link"
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h3 className="st-section-title" style={{ fontSize: 13, color: "var(--st-muted)" }}>
          {t("start.updates")}
        </h3>
        <p className="st-section-sub">
          Installed as a PWA, Flowing Mind updates itself; check here to pull a new version now.
        </p>
        <div className="st-card" style={{ padding: 16, marginTop: 10 }}>
          <button type="button" className="st-btn" onClick={() => onCheckForUpdates?.()}>
            {t("about.checkUpdates")}
          </button>
          {/* Renders only when the browser offers installation (or iOS Safari); otherwise nothing. */}
          <InstallButton className="st-install-about" />
        </div>
      </section>

      <div style={{ fontSize: 12.5, color: "var(--st-muted)", lineHeight: 1.6 }}>
        <div>
          {__FLOWING_VERSION__} · {t("about.credit")}
        </div>
        <div>{t("about.licenseCode")}</div>
      </div>
    </div>
  );
}
