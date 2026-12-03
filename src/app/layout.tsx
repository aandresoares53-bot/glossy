import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Glossy – Agendamento para Nail Designers",
  description: "Sistema completo de agendamento online para nail designers. Gerencie sua agenda, clientes e serviços com elegância.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Glossy",
  },
  icons: {
    icon: [
      { url: "/icon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#C97B8E",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Glossy" />
        <meta name="msapplication-TileImage" content="/icon-144.png" />
        <meta name="msapplication-TileColor" content="#C97B8E" />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', function() {
              navigator.serviceWorker.register('/sw.js');
            });
          }
          (function() {
            var banner = null;
            window.addEventListener('beforeinstallprompt', function(e) {
              e.preventDefault();
              window.__pwaPrompt = e;
              if (!banner) {
                banner = document.createElement('div');
                banner.id = 'pwa-install-banner';
                banner.innerHTML = '<span style="font-size:28px">💅</span><div style="flex:1"><div style="font-weight:600;color:#7C3D52;font-size:14px">Instalar Glossy</div><div style="color:#9B6675;font-size:12px">Adicione à tela inicial</div></div><button id="pwa-install-btn" style="background:#C97B8E;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:600;cursor:pointer;font-size:13px">Instalar</button><button id="pwa-dismiss-btn" style="background:none;border:none;cursor:pointer;color:#9B6675;font-size:18px;padding:0 4px">✕</button>';
                Object.assign(banner.style, {display:'flex',position:'fixed',bottom:'16px',left:'50%',transform:'translateX(-50%)',zIndex:'9999',background:'#fff',border:'1.5px solid #EDD8DC',borderRadius:'16px',padding:'14px 20px',boxShadow:'0 4px 20px rgba(201,123,142,0.18)',alignItems:'center',gap:'12px',maxWidth:'340px',width:'calc(100% - 32px)'});
                document.body.appendChild(banner);
                document.getElementById('pwa-install-btn').addEventListener('click', function() {
                  window.__pwaPrompt.prompt();
                  window.__pwaPrompt.userChoice.then(function() { banner.remove(); banner = null; });
                });
                document.getElementById('pwa-dismiss-btn').addEventListener('click', function() { banner.remove(); banner = null; });
                setTimeout(function() { if (banner) { banner.remove(); banner = null; } }, 10000);
              }
            });
          })();
        `}} />
      </body>
    </html>
  );
}
