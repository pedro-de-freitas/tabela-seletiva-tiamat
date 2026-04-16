export type Player = {
  id: string
  nickname: string
  lane: string
}

export type MatchRecord = {
  id: string
  playerId: string
  matchNumber: number
  kills: number
  deaths: number
  assists: number
  nota: number
  farm: number
  dano: number
  participacao: number
  createdAt: string
}

export type PlayerSummary = {
  id: string
  nickname: string
  lane: string
  partidas: number
  mediaKills: number
  mediaDeaths: number
  mediaAssists: number
  mediaNota: number
  mediaFarm: number
  mediaDano: number
  mediaParticipacao: number
  mediaFinal: number
}