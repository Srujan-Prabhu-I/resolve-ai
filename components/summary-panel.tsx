'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  FileText,
  Building2,
  AlertTriangle,
  Clock,
  ChevronRight,
  ExternalLink,
  BarChart3,
} from 'lucide-react'
import { useState, useEffect } from 'react'

interface ComplaintStats {
  [category: string]: number
}

export function SummaryPanel() {
  const [stats, setStats] = useState<ComplaintStats>({})
  const [currentComplaint, setCurrentComplaint] = useState<any>(null)

  // Fetch real-time stats from API
  useEffect(() => {
    // This would normally fetch from an API endpoint
    // For now, we'll use the in-memory stats from the chat API
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/stats')
        if (response.ok) {
          const data = await response.json()
          setStats(data)
        }
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      }
    }
    
    fetchStats()
    const interval = setInterval(fetchStats, 5000) // Update every 5 seconds
    return () => clearInterval(interval)
  }, [])

  return (
    <aside className="hidden xl:flex flex-col w-80 border-l border-border bg-card/50">
      <div className="p-4 border-b border-border">
        <h2 className="font-semibold text-foreground">Complaint Insights</h2>
        <p className="text-sm text-muted-foreground mt-0.5">Real-time system analytics</p>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-4 space-y-4">
          <Card className="bg-surface-elevated border-border/50">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-medium">System Status</CardTitle>
                <Badge className="bg-green-500/10 text-green-500 border-green-500/30">
                  Active
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-3.5" />
                <span>Processing complaints in real-time</span>
              </div>
            </CardContent>
          </Card>

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
              <BarChart3 className="size-4" />
              Complaint Distribution
            </h3>
            <div className="space-y-2">
              {Object.entries(stats).length > 0 ? (
                Object.entries(stats).map(([category, count]) => (
                  <StatCard
                    key={category}
                    icon={FileText}
                    label={category}
                    value={count.toString()}
                    iconColor="text-primary"
                  />
                ))
              ) : (
                <p className="text-xs text-muted-foreground">No complaints processed yet</p>
              )}
            </div>
          </div>

          <Separator className="bg-border" />

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Resolution Pathways
            </h3>
            <div className="space-y-2">
              <ResolutionPathway
                department="Telecom Regulatory Authority"
                category="Telecom"
                avgTime="24-48 hours"
              />
              <ResolutionPathway
                department="Water Board"
                category="Water"
                avgTime="48-72 hours"
              />
              <ResolutionPathway
                department="Electricity Board"
                category="Electricity"
                avgTime="12-24 hours"
              />
              <ResolutionPathway
                department="Public Works Department"
                category="Roads"
                avgTime="3-5 days"
              />
              <ResolutionPathway
                department="Municipal Corporation"
                category="Sanitation"
                avgTime="24-48 hours"
              />
              <ResolutionPathway
                department="Labour Department"
                category="Labour"
                avgTime="7-14 days"
              />
            </div>
          </div>

          <Separator className="bg-border" />

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <QuickAction label="View All Stats" />
              <QuickAction label="Export Report" />
              <QuickAction label="System Settings" />
            </div>
          </div>
        </div>
      </ScrollArea>
    </aside>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  iconColor,
}: {
  icon: React.ElementType
  label: string
  value: string
  iconColor: string
}) {
  return (
    <Card className="bg-surface-elevated border-border/50">
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Icon className={`size-3.5 ${iconColor}`} />
            <span className="text-xs text-muted-foreground">{label}</span>
          </div>
          <p className="text-sm font-semibold text-foreground">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}

function ResolutionPathway({
  department,
  category,
  avgTime,
}: {
  department: string
  category: string
  avgTime: string
}) {
  return (
    <div className="p-3 rounded-lg bg-surface-elevated border border-border/50">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{category}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{department}</p>
        </div>
        <Badge variant="secondary" className="text-xs">
          {avgTime}
        </Badge>
      </div>
    </div>
  )
}

function QuickAction({ label }: { label: string }) {
  return (
    <button className="w-full flex items-center justify-between p-3 rounded-lg bg-surface-elevated border border-border/50 hover:border-border transition-colors group">
      <span className="text-sm text-foreground">{label}</span>
      <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
    </button>
  )
}

