"use client"

import { useMemo, useState } from "react"
import { useLocalStorage } from "@/hooks/useLocalStorage"
import { calcularResumoPlayers, getPlayerName } from "@/lib/utils"
import { MatchRecord, Player } from "@/lib/types"

const STORAGE_PLAYERS = "tiamat_players"
const STORAGE_RECORDS = "tiamat_records"
const ADMIN_PASSWORD = "tiamat123"

const initialPlayers: Player[] = []
const initialRecords: MatchRecord[] = []

type PlayerFormState = {
  nickname: string
  lane: string
}

type RecordFormState = {
  playerId: string
  matchNumber: string
  kills: string
  deaths: string
  assists: string
  nota: string
  farm: string
  dano: string
  participacao: string
}

const initialPlayerForm: PlayerFormState = {
  nickname: "",
  lane: "",
}

const initialRecordForm: RecordFormState = {
  playerId: "",
  matchNumber: "",
  kills: "",
  deaths: "",
  assists: "",
  nota: "",
  farm: "",
  dano: "",
  participacao: "",
}

function toNumber(value: string) {
  const n = Number(value)
  return Number.isFinite(n) ? n : 0
}

function generateId() {
  return crypto.randomUUID()
}

export function SeletivaDashboard() {
  const { value: players, setValue: setPlayers, hydrated: hydratedPlayers } =
    useLocalStorage<Player[]>(STORAGE_PLAYERS, initialPlayers)

  const { value: records, setValue: setRecords, hydrated: hydratedRecords } =
    useLocalStorage<MatchRecord[]>(STORAGE_RECORDS, initialRecords)

  const [isAdmin, setIsAdmin] = useState(false)
  const [password, setPassword] = useState("")
  const [loginError, setLoginError] = useState("")

  const [playerForm, setPlayerForm] = useState<PlayerFormState>(initialPlayerForm)
  const [recordForm, setRecordForm] = useState<RecordFormState>(initialRecordForm)

  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)

  const hydrated = hydratedPlayers && hydratedRecords

  const ranking = useMemo(() => calcularResumoPlayers(players, records), [players, records])
  const mvp = ranking[0]

  function handleLogin() {
    if (password === ADMIN_PASSWORD) {
      setIsAdmin(true)
      setPassword("")
      setLoginError("")
      return
    }

    setLoginError("Senha incorreta.")
  }

  function handleAddPlayer() {
    if (!playerForm.nickname.trim()) return

    const newPlayer: Player = {
      id: generateId(),
      nickname: playerForm.nickname.trim(),
      lane: playerForm.lane.trim(),
    }

    setPlayers((prev) => [...prev, newPlayer])
    setPlayerForm(initialPlayerForm)
  }

  function handleDeletePlayer(playerId: string) {
    setPlayers((prev) => prev.filter((player) => player.id !== playerId))
    setRecords((prev) => prev.filter((record) => record.playerId !== playerId))
  }

  function handleSaveRecord() {
    if (!recordForm.playerId) return
    if (!recordForm.matchNumber) return

    const payload: MatchRecord = {
      id: editingRecordId ?? generateId(),
      playerId: recordForm.playerId,
      matchNumber: toNumber(recordForm.matchNumber),
      kills: toNumber(recordForm.kills),
      deaths: toNumber(recordForm.deaths),
      assists: toNumber(recordForm.assists),
      nota: toNumber(recordForm.nota),
      farm: toNumber(recordForm.farm),
      dano: toNumber(recordForm.dano),
      participacao: toNumber(recordForm.participacao),
      createdAt: new Date().toISOString(),
    }

    if (editingRecordId) {
      setRecords((prev) =>
        prev.map((record) => (record.id === editingRecordId ? payload : record))
      )
    } else {
      setRecords((prev) => [...prev, payload])
    }

    setRecordForm(initialRecordForm)
    setEditingRecordId(null)
  }

  function handleEditRecord(recordId: string) {
    const record = records.find((item) => item.id === recordId)
    if (!record) return

    setEditingRecordId(record.id)
    setRecordForm({
      playerId: record.playerId,
      matchNumber: String(record.matchNumber),
      kills: String(record.kills),
      deaths: String(record.deaths),
      assists: String(record.assists),
      nota: String(record.nota),
      farm: String(record.farm),
      dano: String(record.dano),
      participacao: String(record.participacao),
    })
  }

  function handleDeleteRecord(recordId: string) {
    setRecords((prev) => prev.filter((record) => record.id !== recordId))

    if (editingRecordId === recordId) {
      setEditingRecordId(null)
      setRecordForm(initialRecordForm)
    }
  }

  function handleCancelEdit() {
    setEditingRecordId(null)
    setRecordForm(initialRecordForm)
  }

  if (!hydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        Carregando...
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-4 text-white md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold md:text-4xl">Seletiva Tiamat GG</h1>
            <p className="mt-2 text-zinc-400">
              Cadastro de jogadores, partidas e ranking automático.
            </p>
          </div>

          <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-950 p-4">
            {!isAdmin ? (
              <div className="space-y-3">
                <p className="text-sm text-zinc-300">Entrar como administrador</p>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Digite sua senha"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2 outline-none"
                />
                <button
                  onClick={handleLogin}
                  className="w-full rounded-xl bg-white px-4 py-2 font-semibold text-black"
                >
                  Entrar
                </button>
                {loginError ? <p className="text-sm text-red-400">{loginError}</p> : null}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-emerald-400">Modo admin ativado.</p>
                <button
                  onClick={() => setIsAdmin(false)}
                  className="w-full rounded-xl border border-zinc-700 px-4 py-2"
                >
                  Sair do admin
                </button>
              </div>
            )}
          </div>
        </header>

        {mvp ? (
          <section className="rounded-2xl border border-yellow-500/30 bg-gradient-to-r from-yellow-500/10 to-amber-300/10 p-6">
            <p className="text-sm uppercase tracking-wide text-yellow-300">MVP atual</p>
            <div className="mt-3 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-2xl font-bold">{mvp.nickname}</h2>
                <p className="text-zinc-300">
                  {mvp.partidas} partida(s) • Lane: {mvp.lane || "Não informada"}
                </p>
              </div>
              <div className="text-left md:text-right">
                <p className="text-sm text-zinc-400">Média final</p>
                <p className="text-4xl font-extrabold text-yellow-300">{mvp.mediaFinal}</p>
              </div>
            </div>
          </section>
        ) : null}

        {isAdmin ? (
          <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-xl font-bold">Adicionar jogador</h3>
              <div className="mt-4 grid gap-4">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Nickname</label>
                  <input
                    value={playerForm.nickname}
                    onChange={(e) =>
                      setPlayerForm((prev) => ({ ...prev, nickname: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Lane</label>
                  <input
                    value={playerForm.lane}
                    onChange={(e) =>
                      setPlayerForm((prev) => ({ ...prev, lane: e.target.value }))
                    }
                    placeholder="Gold, Mid, Jungle, Exp, Roam..."
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <button
                  onClick={handleAddPlayer}
                  className="rounded-xl bg-white px-4 py-2 font-semibold text-black"
                >
                  Salvar jogador
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <h3 className="text-xl font-bold">
                {editingRecordId ? "Editar registro de partida" : "Adicionar registro de partida"}
              </h3>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm text-zinc-300">Jogador</label>
                  <select
                    value={recordForm.playerId}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, playerId: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  >
                    <option value="">Selecione</option>
                    {players.map((player) => (
                      <option key={player.id} value={player.id}>
                        {player.nickname}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Número da partida</label>
                  <input
                    type="number"
                    value={recordForm.matchNumber}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, matchNumber: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Kills</label>
                  <input
                    type="number"
                    value={recordForm.kills}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, kills: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Deaths</label>
                  <input
                    type="number"
                    value={recordForm.deaths}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, deaths: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Assists</label>
                  <input
                    type="number"
                    value={recordForm.assists}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, assists: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Nota</label>
                  <input
                    type="number"
                    step="0.1"
                    value={recordForm.nota}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, nota: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Farm</label>
                  <input
                    type="number"
                    value={recordForm.farm}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, farm: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Dano</label>
                  <input
                    type="number"
                    value={recordForm.dano}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, dano: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">Participação</label>
                  <input
                    type="number"
                    value={recordForm.participacao}
                    onChange={(e) =>
                      setRecordForm((prev) => ({ ...prev, participacao: e.target.value }))
                    }
                    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2 outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={handleSaveRecord}
                  className="rounded-xl bg-white px-4 py-2 font-semibold text-black"
                >
                  {editingRecordId ? "Salvar edição" : "Adicionar registro"}
                </button>

                {editingRecordId ? (
                  <button
                    onClick={handleCancelEdit}
                    className="rounded-xl border border-zinc-700 px-4 py-2"
                  >
                    Cancelar edição
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <h3 className="text-xl font-bold">Ranking geral</h3>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-zinc-400">
                  <th className="px-3 py-3">#</th>
                  <th className="px-3 py-3">Jogador</th>
                  <th className="px-3 py-3">Lane</th>
                  <th className="px-3 py-3">Partidas</th>
                  <th className="px-3 py-3">Kills</th>
                  <th className="px-3 py-3">Deaths</th>
                  <th className="px-3 py-3">Assists</th>
                  <th className="px-3 py-3">Nota</th>
                  <th className="px-3 py-3">Farm</th>
                  <th className="px-3 py-3">Dano</th>
                  <th className="px-3 py-3">Participação</th>
                  <th className="px-3 py-3">Média final</th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((player, index) => (
                  <tr key={player.id} className="border-b border-zinc-800/60">
                    <td className="px-3 py-3">{index + 1}</td>
                    <td className="px-3 py-3 font-semibold">{player.nickname}</td>
                    <td className="px-3 py-3">{player.lane || "-"}</td>
                    <td className="px-3 py-3">{player.partidas}</td>
                    <td className="px-3 py-3">{player.mediaKills}</td>
                    <td className="px-3 py-3">{player.mediaDeaths}</td>
                    <td className="px-3 py-3">{player.mediaAssists}</td>
                    <td className="px-3 py-3">{player.mediaNota}</td>
                    <td className="px-3 py-3">{player.mediaFarm}</td>
                    <td className="px-3 py-3">{player.mediaDano}</td>
                    <td className="px-3 py-3">{player.mediaParticipacao}</td>
                    <td className="px-3 py-3 font-bold text-emerald-400">
                      {player.mediaFinal}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
          <div className="flex items-center justify-between gap-4">
            <h3 className="text-xl font-bold">Histórico de partidas</h3>
            <p className="text-sm text-zinc-400">
              Aqui você edita a partida 1, 2, 3... de cada jogador.
            </p>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800 text-left text-zinc-400">
                  <th className="px-3 py-3">Jogador</th>
                  <th className="px-3 py-3">Partida</th>
                  <th className="px-3 py-3">Kills</th>
                  <th className="px-3 py-3">Deaths</th>
                  <th className="px-3 py-3">Assists</th>
                  <th className="px-3 py-3">Nota</th>
                  <th className="px-3 py-3">Farm</th>
                  <th className="px-3 py-3">Dano</th>
                  <th className="px-3 py-3">Participação</th>
                  {isAdmin ? <th className="px-3 py-3">Ações</th> : null}
                </tr>
              </thead>
              <tbody>
                {[...records]
                  .sort((a, b) => {
                    if (a.matchNumber !== b.matchNumber) {
                      return a.matchNumber - b.matchNumber
                    }
                    return a.createdAt.localeCompare(b.createdAt)
                  })
                  .map((record) => (
                    <tr key={record.id} className="border-b border-zinc-800/60">
                      <td className="px-3 py-3 font-semibold">
                        {getPlayerName(players, record.playerId)}
                      </td>
                      <td className="px-3 py-3">{record.matchNumber}</td>
                      <td className="px-3 py-3">{record.kills}</td>
                      <td className="px-3 py-3">{record.deaths}</td>
                      <td className="px-3 py-3">{record.assists}</td>
                      <td className="px-3 py-3">{record.nota}</td>
                      <td className="px-3 py-3">{record.farm}</td>
                      <td className="px-3 py-3">{record.dano}</td>
                      <td className="px-3 py-3">{record.participacao}</td>
                      {isAdmin ? (
                        <td className="px-3 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleEditRecord(record.id)}
                              className="rounded-lg border border-zinc-700 px-3 py-1"
                            >
                              Editar
                            </button>
                            <button
                              onClick={() => handleDeleteRecord(record.id)}
                              className="rounded-lg bg-red-500 px-3 py-1 text-white"
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      ) : null}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </section>

        {isAdmin ? (
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <h3 className="text-xl font-bold">Jogadores cadastrados</h3>

            <div className="mt-4 grid gap-3">
              {players.map((player) => (
                <div
                  key={player.id}
                  className="flex flex-col gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4 md:flex-row md:items-center md:justify-between"
                >
                  <div>
                    <p className="font-semibold">{player.nickname}</p>
                    <p className="text-sm text-zinc-400">{player.lane || "Sem lane"}</p>
                  </div>

                  <button
                    onClick={() => handleDeletePlayer(player.id)}
                    className="rounded-lg bg-red-500 px-4 py-2 text-white"
                  >
                    Excluir jogador
                  </button>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  )
}