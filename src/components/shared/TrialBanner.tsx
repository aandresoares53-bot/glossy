import Link from "next/link";

export default function TrialBanner({ daysLeft }: { daysLeft: number }) {
  return (
    <div style={{
      background: "linear-gradient(90deg, #C97B8E, #B56B7E, #C97B8E)",
      backgroundSize: "200% 100%",
      animation: "shimmer 3s linear infinite",
      padding: "10px 20px",
      textAlign: "center",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      position: "relative",
      zIndex: 50,
    }}>
      <span style={{ fontSize: 14 }}>⏳</span>
      <span style={{ color: "white", fontSize: 13, fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        Seu trial termina em{" "}
        <strong>{daysLeft} dia{daysLeft !== 1 ? "s" : ""}</strong>.{" "}
        <Link href="/assinatura" style={{
          color: "white",
          textDecoration: "underline",
          fontWeight: 700,
          opacity: 0.95,
        }}>
          Assinar por R$39,90/mês →
        </Link>
      </span>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  );
}
