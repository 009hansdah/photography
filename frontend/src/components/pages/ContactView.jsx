import { motion } from "framer-motion";

export default function ContactView() {
  return (
    <div className="dummy-page" style={{ padding: "160px 40px", minHeight: "100vh", color: "var(--color-ink)", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "2rem", fontFamily: "var(--font-display)" }}>Contact</h1>
      <p style={{ fontSize: "1.2rem", lineHeight: "1.6", marginBottom: "2rem" }}>
        Interested in prints, commissions, or collaborations? We would love to hear from you.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        <div>
          <h3 style={{ fontSize: "1rem", color: "rgba(17,17,17,0.5)", marginBottom: "0.5rem" }}>EMAIL</h3>
          <a href="mailto:hansdahnarayan987@gmail.com" style={{ fontSize: "1.2rem", color: "var(--color-ink)", textDecoration: "none" }}>hello@hansdah.com</a>
        </div>
        <div>
          <h3 style={{ fontSize: "1rem", color: "rgba(17,17,17,0.5)", marginBottom: "0.5rem" }}>STUDIO</h3>
          <p style={{ fontSize: "1.2rem" }}>122, Hall - 3, Rabindra Nath Tagore Hall of Residence, NIT Durgapur - 713209</p>
        </div>
      </div>
    </div>
  );
}
