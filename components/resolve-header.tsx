'use client'

import { ResolveLogo } from '@/components/resolve-logo'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Bell, Plus, Menu } from 'lucide-react'

interface HeaderProps {
  onMenuClick: () => void
}

export function ResolveHeader({ onMenuClick }: HeaderProps) {
  return (
    <header className="flex items-center justify-between h-14 px-4 border-b border-border bg-[#111827]/90 backdrop-blur-sm">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden size-9"
          onClick={onMenuClick}
        >
          <Menu className="size-5" />
          <span className="sr-only">Toggle menu</span>
        </Button>
        <div className="flex items-center gap-2.5">
          <ResolveLogo className="w-10 h-10" />
          <div>
          <h1 className="font-semibold text-foreground">Resolve AI</h1>
          <p className="text-xs text-muted-foreground hidden sm:block">
            AI Complaint Resolution Assistant
          </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-9 text-muted-foreground hover:text-foreground relative"
        >
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 size-2 bg-primary rounded-full" />
          <span className="sr-only">Notifications</span>
        </Button>
        <Button className="hidden sm:flex gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] text-[#0A0F1C] hover:brightness-110">
          <Plus className="size-4" />
          New Complaint
        </Button>
        <Avatar className="size-8 border border-border">
          <AvatarFallback className="bg-secondary text-secondary-foreground text-xs">
            JD
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}

