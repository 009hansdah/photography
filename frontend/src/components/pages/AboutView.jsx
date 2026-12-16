import { motion } from "framer-motion";

export default function AboutView() {
  return (
    <div className="dummy-page" style={{ padding: "160px 40px", minHeight: "100vh", color: "var(--color-ink)", maxWidth: "800px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "2rem", fontFamily: "var(--font-display)" }}>About HANSDAH</h1>
      <p style={{ fontSize: "1.2rem", lineHeight: "1.6", marginBottom: "1.5rem" }}>
        Welcome to HANSDAH photography. We capture the essence of fleeting moments, transforming ordinary scenes into extraordinary visual stories.
      </p>
      <p style={{ fontSize: "1.2rem", lineHeight: "1.6" }}>
        Our focus spans dramatic landscapes, intimate portraits, and urban architecture. Each photograph is a careful study of light, texture, and emotion.
      </p>
    </div>
  );
}
