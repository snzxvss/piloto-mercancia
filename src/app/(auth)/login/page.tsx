"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

function hexToRgb(hex: string): string {
  const clean = hex.replace("#", "")
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  return `${r},${g},${b}`
}

export default function LoginPage() {
  const router = useRouter()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [nombreApp, setNombreApp] = useState("")
  const [logoPath, setLogoPath] = useState<string | null>(null)
  const [colorPrimario, setColorPrimario] = useState("#6366f1")

  useEffect(() => {
    fetch("/api/configuracion")
      .then((res) => res.json())
      .then((data: { nombreApp?: string; logoPath?: string | null; colorPrimario?: string }) => {
        setNombreApp(data.nombreApp ?? "")
        setLogoPath(data.logoPath ?? null)
        setColorPrimario(data.colorPrimario ?? "#6366f1")
      })
      .catch(() => {})
  }, [])

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    const response = await signIn("credentials", {
      username,
      password,
      redirect: false,
      callbackUrl: "/",
    })

    setLoading(false)

    if (!response || response.error) {
      setError("Usuario o contraseña incorrectos")
      return
    }

    router.push("/")
    router.refresh()
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-4 py-10">
      <div
        className="animate-gradient pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(circle at 20% 20%, rgba(${hexToRgb(colorPrimario || "#6366f1")}, 0.2), transparent 35%), radial-gradient(circle at 80% 0%, rgba(${hexToRgb(colorPrimario || "#6366f1")}, 0.25), transparent 45%), radial-gradient(circle at 50% 100%, rgba(${hexToRgb(colorPrimario || "#6366f1")}, 0.15), transparent 35%)`,
        }}
      />
      <Card className="animate-fade-in-up relative z-10 w-full max-w-md border-zinc-800/70 bg-zinc-900/90 backdrop-blur-md">
        <CardHeader className="space-y-2 text-center">
          {logoPath ? (
            <img src={logoPath} alt={nombreApp || "Logo"} className="mx-auto h-16 w-16 rounded-xl border border-white/10 object-contain" />
          ) : null}
          {nombreApp ? (
            <CardTitle className="text-3xl font-bold tracking-tight text-white">{nombreApp}</CardTitle>
          ) : null}
          <CardDescription className="text-zinc-300">Ingresa para continuar al dashboard</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-zinc-200">
                Usuario
              </Label>
              <Input
                id="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="admin"
                required
                className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-zinc-200">
                Contraseña
              </Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                required
                className="border-zinc-700 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500"
              />
            </div>
            {error ? (
              <p className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>
            ) : null}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Ingresando..." : "Iniciar sesión"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
