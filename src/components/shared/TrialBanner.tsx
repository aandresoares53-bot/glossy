import Link from "next/link";

export default function TrialBanner({ daysLeft }: { daysLeft: number }) {
  return (
    <div style={{
      background: "linear-gradient(90deg, #FEF0F3, #F9E8EC, #FEF0F3)",
      backgroundSize: "200% 100%",
      animation: "shimmer 4s linear infinite",
      padding: "8px 16px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      borderBottom: "1px solid #EDD8DC",
    }}>
      <span style={{ fontSize: 13 }}>⏳</span>
      <span style={{ color: "#A85E72", fontSize: "0.8rem", fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 500 }}>
        Trial termina em <strong>{daysLeft} dia{daysLeft !== 1 ? "s" : ""}</strong>.{" "}
        <Link href="/assinatura" style={{ color: "#C97B8E", textDecoration: "underline", fontWeight: 700 }}>
          Assinar por R$39,90/mês →
        </Link>
      </span>
      <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
    </div>
  );
}
