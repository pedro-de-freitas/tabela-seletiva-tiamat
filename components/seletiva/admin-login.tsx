"use client"

import { useState } from "react"

const ADMIN_PASSWORD = "tiamat123"

type AdminLoginProps = {
  isAdmin: boolean
  onLogin: () => void
  onLogout: () => void
}

export function AdminLogin({ isAdmin, onLogin, onLogout }: AdminLoginProps) {
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  function handleLogin() {
    if (password === ADMIN_PASSWORD) {
      onLogin()
      setPassword("")
      setError("")
      return
    }

    setError("Senha incorreta.")
  }

  return (
    <div className="w-full md:w-[360px] rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
      <div className="space-y-3">
        <div className="text-sm text-zinc-300">
          Acesso administrador
        </div>

        {!isAdmin ? (
          <>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
            />

            <button
              onClick={handleLogin}
              className="w-full rounded-xl bg-white px-4 py-2 font-semibold text-black"
            >
              Entrar
            </button>

            {error ? (
              <p className="text-sm text-red-400">{error}</p>
            ) : null}
          </>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-emerald-400">
              Modo admin ativado.
            </p>

            <button
              onClick={onLogout}
              className="w-full rounded-xl border border-zinc-700 px-4 py-2"
            >
              Sair do admin
            </button>
          </div>
        )}
      </div>
    </div>
  )
}