import type { Metadata } from "next"
import "./globals.css"

export const metadata: Metadata = {
  title: "Tiamat GG | Seletiva",
  description: "Painel de avaliação da seletiva da Tiamat GG",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  )
}