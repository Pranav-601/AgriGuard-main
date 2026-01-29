import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, AlertTriangle, Calendar } from "lucide-react"

interface Crop {
  name: string
  rationale: string
  risk_notes: string
  sowing_window: string
}

interface RecommendationCardProps {
  crop: Crop
  index: number
}

export default function RecommendationCard({ crop, index }: RecommendationCardProps) {
  return (
    <Card className="glass border border-accent/20 rounded-xl p-4 shadow-lg shadow-accent/5 hover:border-accent/40 transition-all animate-slide-up">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-gradient-to-br from-accent/30 to-primary/30">
            <Leaf className="w-4 h-4 text-accent" />
          </div>
          <h3 className="font-semibold text-foreground">{crop.name}</h3>
        </div>
        <Badge className="bg-accent/20 text-accent border border-accent/30">Recommended</Badge>
      </div>

      <div className="space-y-3">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Why This Crop</p>
          <p className="text-sm text-foreground leading-relaxed">{crop.rationale}</p>
        </div>

        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-accent/60" />
          <span className="text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Sowing Window:</span> {crop.sowing_window}
          </span>
        </div>

        <div className="bg-background/50 border border-orange-500/20 rounded-lg p-3">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-orange-500 uppercase tracking-wide mb-1">Risk Notes</p>
              <p className="text-sm text-muted-foreground">{crop.risk_notes}</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}
