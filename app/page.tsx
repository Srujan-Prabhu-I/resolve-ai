import Link from 'next/link'
import {
  MessageSquareText,
  FilePenLine,
  Landmark,
  ShieldAlert,
} from 'lucide-react'
import { ResolveLogo } from '@/components/resolve-logo'

export default function Home() {
  const features = [
    {
      title: 'Chat-based intake',
      icon: MessageSquareText,
      description: 'Describe issues naturally and capture context fast.',
    },
    {
      title: 'AI complaint drafting',
      icon: FilePenLine,
      description: 'Convert messy details into clear formal complaints.',
    },
    {
      title: 'Authority recommendation',
      icon: Landmark,
      description: 'Route each complaint to the right channel instantly.',
    },
    {
      title: 'Priority classification',
      icon: ShieldAlert,
      description: 'Identify urgency so critical cases get faster action.',
    },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0A0F1C] text-[#E2E8F0]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(6,182,212,0.20),transparent_40%),radial-gradient(circle_at_85%_15%,rgba(34,211,238,0.14),transparent_34%),linear-gradient(135deg,#0A0F1C_20%,#0F172A_62%,#111827_100%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.14] [background-image:linear-gradient(rgba(255,255,255,0.10)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.10)_1px,transparent_1px)] [background-size:40px_40px]" />

      <main className="relative mx-auto flex min-h-screen w-full max-w-6xl flex-col items-center justify-center px-6 py-16">
        <section className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
          <div className="relative mb-8 flex size-24 items-center justify-center rounded-full border border-cyan-300/20 bg-white/5 backdrop-blur-xl sm:size-28">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#06B6D4]/35 via-[#22D3EE]/15 to-[#06B6D4]/35 blur-xl" />
            <div className="relative flex size-16 items-center justify-center rounded-full bg-[#111827] shadow-[0_0_34px_rgba(34,211,238,0.4)]">
              <ResolveLogo className="w-10 h-10" />
            </div>
          </div>

          <h1 className="text-6xl font-extrabold tracking-tight sm:text-7xl md:text-8xl">
            Resolve AI
          </h1>
          <p className="mt-5 text-lg font-medium text-[#E2E8F0] sm:text-xl">
            AI-powered complaint resolution system
          </p>
          <p className="mt-2 text-sm text-[#94A3B8] sm:text-base">
            From frustration → structured action
          </p>

          <Link
            href="/chat"
            className="mt-10 inline-flex h-12 items-center justify-center rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] px-8 text-base font-semibold text-[#0A0F1C] shadow-[0_0_28px_rgba(34,211,238,0.40)] transition-all hover:scale-[1.02] hover:brightness-110 hover:shadow-[0_0_34px_rgba(34,211,238,0.56)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/60"
          >
            Get Started
          </Link>
        </section>

        <section className="mt-16 grid w-full max-w-5xl gap-4 sm:grid-cols-2">
          {features.map(({ title, icon: Icon, description }) => {
            const isChatFeature = title === 'Chat-based intake' || title === 'AI complaint drafting'
            const targetHref = isChatFeature ? '/chat' : '/dashboard'
            
            return (
              <Link
                href={targetHref}
                key={title}
                className="group rounded-2xl border border-[#23324A] bg-[#111827]/85 p-5 text-left backdrop-blur-md transition-all cursor-pointer hover:scale-[1.02] hover:border-[#22D3EE]/80 hover:bg-[#111827] hover:shadow-[0_0_30px_rgba(34,211,238,0.3)] block"
              >
                <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#06B6D4]/25 to-[#22D3EE]/25 text-[#A5F3FC] ring-1 ring-cyan-200/20 transition-colors group-hover:text-white group-hover:ring-cyan-400/50">
                  <Icon className="size-5" />
                </div>
                <h2 className="text-base font-semibold text-[#E2E8F0]">{title}</h2>
                <p className="mt-2 text-sm text-[#94A3B8]">{description}</p>
              </Link>
            )
          })}
        </section>
      </main>
    </div>
  )
}
