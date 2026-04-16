import { MatchRecord, Player, PlayerSummary } from "./types"

function media(values: number[]) {
  if (!values.length) return 0
  return values.reduce((acc, curr) => acc + curr, 0) / values.length
}

export function calcularResumoPlayers(
  players: Player[],
  records: MatchRecord[]
): PlayerSummary[] {
  return players
    .map((player) => {
      const stats = records.filter((record) => record.playerId === player.id)

      const mediaKills = media(stats.map((s) => s.kills))
      const mediaDeaths = media(stats.map((s) => s.deaths))
      const mediaAssists = media(stats.map((s) => s.assists))
      const mediaNota = media(stats.map((s) => s.nota))
      const mediaFarm = media(stats.map((s) => s.farm))
      const mediaDano = media(stats.map((s) => s.dano))
      const mediaParticipacao = media(stats.map((s) => s.participacao))

      const mediaBase =
        (mediaKills +
          mediaAssists +
          mediaNota +
          mediaFarm +
          mediaDano +
          mediaParticipacao) /
        6

      const mediaFinal = Number((mediaBase - mediaDeaths * 0.5).toFixed(2))

      return {
        id: player.id,
        nickname: player.nickname,
        lane: player.lane,
        partidas: stats.length,
        mediaKills: Number(mediaKills.toFixed(2)),
        mediaDeaths: Number(mediaDeaths.toFixed(2)),
        mediaAssists: Number(mediaAssists.toFixed(2)),
        mediaNota: Number(mediaNota.toFixed(2)),
        mediaFarm: Number(mediaFarm.toFixed(2)),
        mediaDano: Number(mediaDano.toFixed(2)),
        mediaParticipacao: Number(mediaParticipacao.toFixed(2)),
        mediaFinal,
      }
    })
    .sort((a, b) => b.mediaFinal - a.mediaFinal)
}

export function getPlayerName(players: Player[], playerId: string) {
  return players.find((player) => player.id === playerId)?.nickname ?? "Desconhecido"
}