"use client";

import { useState, type FormEvent } from "react";
import QRCode from "qrcode";

type Contact = { firstName: string; lastName: string; phone: string; email: string; company: string };
const initial: Contact = { firstName: "", lastName: "", phone: "", email: "", company: "" };

function escapeValue(value: string) {
  return value.trim().replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");
}

function makeVCard(contact: Contact) {
  const first = escapeValue(contact.firstName);
  const last = escapeValue(contact.lastName);
  const full = escapeValue([contact.firstName.trim(), contact.lastName.trim()].filter(Boolean).join(" "));
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${last};${first};;;`,
    `FN:${full}`,
    `TEL;TYPE=CELL:${escapeValue(contact.phone)}`,
  ];
  if (contact.email.trim()) lines.push(`EMAIL;TYPE=INTERNET:${escapeValue(contact.email)}`);
  if (contact.company.trim()) lines.push(`ORG:${escapeValue(contact.company)}`);
  lines.push("END:VCARD");
  return lines.join("\r\n");
}

function DownloadIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v3h16v-3" /></svg>;
}

export default function Home() {
  const [contact, setContact] = useState<Contact>(initial);
  const [qr, setQr] = useState("");
  const [vcard, setVcard] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function update(field: keyof Contact, value: string) {
    setContact((current) => ({ ...current, [field]: value }));
    setQr("");
    setVcard("");
    setError("");
  }

  async function generate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contact.firstName.trim() && !contact.lastName.trim()) {
      setError("Please enter a first or last name.");
      return;
    }
    if (!contact.phone.trim()) {
      setError("Please enter a phone number.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const value = makeVCard(contact);
      const image = await QRCode.toDataURL(value, {
        width: 600,
        margin: 2,
        errorCorrectionLevel: "M",
        color: { dark: "#14213D", light: "#FFFFFF" },
      });
      setVcard(value);
      setQr(image);
    } catch {
      setError("Could not generate the QR code. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function downloadVCard() {
    const blob = new Blob([vcard + "\r\n"], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${[contact.firstName, contact.lastName].filter(Boolean).join("-").toLowerCase().replace(/[^a-z0-9-]/g, "") || "contact"}.vcf`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="ContactQR home">
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /><span /></span>
          <span>contact<span className="brand-accent">qr</span></span>
        </a>
        <a className="header-link" href="#how-it-works">How it works <span aria-hidden="true">↗</span></a>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-eyebrow"><span className="live-dot" /> THE EASIEST WAY TO SHARE CONTACTS</div>
          <h1>Make a connection.<br /><span>Skip the typing.</span></h1>
          <p>Turn your contact details into a scannable QR code. One quick scan, and you&apos;re saved to their phone.</p>
        </section>

        <section className="workspace" aria-label="Contact QR generator">
          <div className="form-panel">
            <div className="panel-heading"><div className="step-number">01</div><div><h2>Your details</h2><p>Fill in what you&apos;d like to share.</p></div></div>
            <form onSubmit={generate}>
              <div className="field-row">
                <div className="field"><label htmlFor="firstName">First name</label><input id="firstName" type="text" autoComplete="given-name" placeholder="e.g. Rahul" value={contact.firstName} onChange={(e) => update("firstName", e.target.value)} maxLength={80} /></div>
                <div className="field"><label htmlFor="lastName">Last name</label><input id="lastName" type="text" autoComplete="family-name" placeholder="e.g. Sharma" value={contact.lastName} onChange={(e) => update("lastName", e.target.value)} maxLength={80} /></div>
              </div>
              <div className="field"><label htmlFor="phone">Phone number <span className="required">*</span></label><input id="phone" type="tel" autoComplete="tel" inputMode="tel" placeholder="e.g. +91 98765 43210" value={contact.phone} onChange={(e) => update("phone", e.target.value)} required maxLength={40} /><span className="field-hint">Include your country code for international contacts.</span></div>
              <div className="field"><label htmlFor="email">Email address <span className="optional">Optional</span></label><input id="email" type="email" autoComplete="email" placeholder="e.g. rahul@example.com" value={contact.email} onChange={(e) => update("email", e.target.value)} maxLength={150} /></div>
              <div className="field"><label htmlFor="company">Company <span className="optional">Optional</span></label><input id="company" type="text" autoComplete="organization" placeholder="e.g. Acme Studio" value={contact.company} onChange={(e) => update("company", e.target.value)} maxLength={100} /></div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="generate-button" type="submit" disabled={busy}><span>{busy ? "Generating…" : "Generate QR code"}</span><span aria-hidden="true">↗</span></button>
            </form>
          </div>

          <div className="preview-panel">
            <div className="panel-heading preview-heading"><div className="step-number">02</div><div><h2>Your QR code</h2><p>Ready to scan and save.</p></div></div>
            <div className={`qr-stage${qr ? " has-qr" : ""}`}>
              <div className="qr-card">
                {qr ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={qr} alt={`QR code to save ${[contact.firstName, contact.lastName].filter(Boolean).join(" ")} as a contact`} width="280" height="280" />
                ) : (
                  <div className="qr-placeholder" aria-hidden="true"><span className="corner corner-tl" /><span className="corner corner-tr" /><span className="corner corner-bl" /><span className="placeholder-center">✦</span></div>
                )}
              </div>
              <p className="preview-caption">{qr ? "Scan with your phone camera to save this contact" : "Your QR code will appear here"}</p>
            </div>
            <div className="download-actions">
              <a className={`download-primary${qr ? "" : " disabled"}`} href={qr || undefined} download="contact-qr.png" aria-disabled={!qr} tabIndex={qr ? 0 : -1}><DownloadIcon /> Download PNG</a>
              <button className="download-secondary" type="button" onClick={downloadVCard} disabled={!vcard}><DownloadIcon /> Download .vcf</button>
            </div>
            <p className="preview-note">Your details stay in this browser. Nothing is uploaded.</p>
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div><span className="section-kicker">SIMPLE BY DESIGN</span><h2>From hello to saved<br />in three steps.</h2></div>
          <div className="how-steps">
            <div><span>01</span><h3>Add your details</h3><p>Enter your name, phone, and any extras you want to share.</p></div>
            <div><span>02</span><h3>Generate your code</h3><p>We turn your details into a vCard QR code instantly.</p></div>
            <div><span>03</span><h3>Share and connect</h3><p>Show the QR on screen or download it for later.</p></div>
          </div>
        </section>
      </main>
      <footer><span>contact<span className="brand-accent">qr</span></span><span>Make every introduction count.</span></footer>
    </div>
  );
}
