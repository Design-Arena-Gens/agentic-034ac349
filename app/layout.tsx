export const metadata = {
  title: "n8n AI Workflow Architect",
  description: "Telegram-based AI to design and document n8n workflows"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Inter, system-ui, Arial, sans-serif", background: "#0b1220", color: "#e6edf3" }}>
        {children}
      </body>
    </html>
  );
}
