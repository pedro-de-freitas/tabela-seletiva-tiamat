import { Trophy } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RankedPlayer } from "@/lib/types"

type MvpCardProps = {
  player?: RankedPlayer
}

export function MvpCard({ player }: MvpCardProps) {
  if (!player) return null

  return (
    <Card className="rounded-2xl border-amber-400/30 bg-gradient-to-r from-amber-500/20 to-yellow-300/10 text-white">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-amber-300">
          <Trophy className="h-5 w-5" /> MVP atual
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-2xl font-bold">{player.nickname}</p>
          <p className="text-zinc-300">Melhor média da seletiva.</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-zinc-400">Média final</p>
          <p className="text-3xl font-extrabold text-amber-300">{player.mediaFinal}</p>
        </div>
      </CardContent>
    </Card>
  )
}