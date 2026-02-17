import { Header } from "@/components/layout/Header"
import { MobileNav } from "@/components/layout/MobileNav"
import { Sidebar } from "@/components/layout/Sidebar"
import { getConfig } from "@/lib/data/config"

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `${r},${g},${b}`
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const config = await getConfig()

  return (
    <div
      className="min-h-screen bg-background text-zinc-100"
      style={{ "--app-primary-rgb": hexToRgb(config.colorPrimario || "#6366f1") } as React.CSSProperties}
    >
      <Sidebar nombreApp={config.nombreApp} logoPath={config.logoPath} />
      <div className="lg:pl-64">
        <Header nombreApp={config.nombreApp} logoPath={config.logoPath} />
        <main className="p-4 pb-24 md:p-6 md:pb-6 lg:p-8">{children}</main>
      </div>
      <MobileNav />
    </div>
  )
}
