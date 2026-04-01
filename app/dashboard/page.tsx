'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  BarChart3,
  TrendingUp,
  ArrowLeft,
  Wifi,
  Droplets,
  Zap,
  Landmark,
  Trash2,
  Briefcase,
  HelpCircle,
  RefreshCw,
} from 'lucide-react'
import { ResolveLogo } from '@/components/resolve-logo'

const CATEGORY_META: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  Telecom: { icon: Wifi, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  Water: { icon: Droplets, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  Electricity: { icon: Zap, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  Roads: { icon: Landmark, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  Sanitation: { icon: Trash2, color: 'text-green-400', bg: 'bg-green-500/10' },
  Labour: { icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  Other: { icon: HelpCircle, color: 'text-slate-400', bg: 'bg-slate-500/10' },
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)

  async function fetchStats() {
    setLoading(true)
    try {
      const res = await fetch('/api/stats')
      const data = await res.json()
      // The stats endpoint can return { stats: {...} } or just {...}
      setStats(data.stats ?? data ?? {})
    } catch {
      setStats({})
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  const entries = Object.entries(stats).sort(([, a], [, b]) => b - a)
  const totalComplaints = entries.reduce((sum, [, count]) => sum + count, 0)
  const topCategory = entries.length > 0 ? entries[0][0] : 'N/A'

  return (
    <div className="relative min-h-screen bg-[#0A0F1C] text-[#E2E8F0]">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.12),transparent_50%)]" />

      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-[#1E293B] bg-[#0A0F1C]/80 px-6 py-4 backdrop-blur-xl">
        <Link href="/" className="flex items-center gap-3 group">
          <ResolveLogo className="w-8 h-8" />
          <span className="font-semibold text-lg hidden sm:inline">Resolve AI</span>
        </Link>
        <div className="h-6 w-px bg-[#1E293B]" />
        <div className="flex items-center gap-2">
          <BarChart3 className="size-5 text-[#22D3EE]" />
          <h1 className="text-lg font-semibold">Transparency Dashboard</h1>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <button
            onClick={fetchStats}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E293B] px-3 py-2 text-xs font-medium text-[#94A3B8] hover:text-white hover:bg-[#334155] transition-colors"
          >
            <RefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            href="/chat"
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] px-4 py-2 text-sm font-semibold text-[#0A0F1C] hover:brightness-110 transition-all"
          >
            <ArrowLeft className="size-4" />
            Back to Chat
          </Link>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-6 py-10">
        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <StatCard
            label="Total Complaints"
            value={totalComplaints.toString()}
            icon={BarChart3}
            accent="text-[#22D3EE]"
          />
          <StatCard
            label="Categories Tracked"
            value={entries.length.toString()}
            icon={TrendingUp}
            accent="text-emerald-400"
          />
          <StatCard
            label="Top Category"
            value={topCategory}
            icon={(CATEGORY_META[topCategory] ?? CATEGORY_META.Other).icon}
            accent={(CATEGORY_META[topCategory] ?? CATEGORY_META.Other).color}
          />
        </div>

        {/* Category Breakdown */}
        <section className="rounded-2xl border border-[#1E293B] bg-[#111827]/60 backdrop-blur-md p-6">
          <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <BarChart3 className="size-5 text-[#22D3EE]" />
            Complaint Distribution by Category
          </h2>

          {loading && entries.length === 0 ? (
            <div className="flex justify-center py-16">
              <RefreshCw className="size-6 text-[#94A3B8] animate-spin" />
            </div>
          ) : entries.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-[#94A3B8] text-sm">No complaints recorded yet.</p>
              <Link href="/chat" className="inline-block mt-4 text-[#22D3EE] text-sm hover:underline">
                File your first complaint →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {entries.map(([category, count]) => {
                const meta = CATEGORY_META[category] ?? CATEGORY_META.Other
                const Icon = meta.icon
                const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0

                return (
                  <div key={category} className="flex items-center gap-4">
                    <div className={`flex items-center justify-center size-9 rounded-lg ${meta.bg}`}>
                      <Icon className={`size-4 ${meta.color}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium truncate">{category}</span>
                        <span className="text-xs text-[#94A3B8] tabular-nums">{count} complaint{count !== 1 ? 's' : ''} · {pct}%</span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#1E293B] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] transition-all duration-700 ease-out"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Info Panel */}
        <section className="mt-8 rounded-2xl border border-[#1E293B] bg-[#111827]/60 backdrop-blur-md p-6">
          <h2 className="text-lg font-semibold mb-4">How Resolve AI Works</h2>
          <div className="grid sm:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Describe', desc: 'Explain your issue in natural language via chat.' },
              { step: '2', title: 'Classify', desc: 'NLP identifies category, severity & urgency score.' },
              { step: '3', title: 'Route', desc: 'Auto-assigned to the correct department with steps.' },
              { step: '4', title: 'Act', desc: 'Get a formal complaint draft and next action items.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-[#22D3EE]/10 text-[#22D3EE] text-sm font-bold border border-[#22D3EE]/20">
                  {item.step}
                </div>
                <p className="text-sm font-semibold">{item.title}</p>
                <p className="mt-1 text-xs text-[#94A3B8]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

function StatCard({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: string
  icon: React.ElementType
  accent: string
}) {
  return (
    <div className="rounded-2xl border border-[#1E293B] bg-[#111827]/60 backdrop-blur-md p-5">
      <div className="flex items-center gap-3 mb-3">
        <div className={`flex items-center justify-center size-9 rounded-lg bg-white/5 ${accent}`}>
          <Icon className="size-4" />
        </div>
        <span className="text-xs text-[#94A3B8] uppercase tracking-wider font-medium">{label}</span>
      </div>
      <p className={`text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  )
}
