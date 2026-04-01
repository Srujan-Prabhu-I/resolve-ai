'use client'

import { ResolveLogo } from '@/components/resolve-logo'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Plus,
  MessageSquare,
  FolderOpen,
  Archive,
  Users,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  onNewChat?: () => void
}

export function ResolveSidebar({ collapsed, onToggle, onNewChat }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        'relative flex h-full flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex items-center gap-3 p-4 border-b border-sidebar-border h-14 shrink-0">
        <ResolveLogo className="w-8 h-8 shrink-0" />
        {!collapsed && (
          <span className="font-semibold text-sidebar-foreground truncate">Resolve AI</span>
        )}
      </div>

      <div className="p-3">
        <Button
          onClick={onNewChat}
          className={cn(
            'w-full gap-2 rounded-xl bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] text-[#0A0F1C] hover:brightness-110 glow',
            collapsed && 'px-0'
          )}
        >
          <Plus className="size-4 shrink-0" />
          {!collapsed && <span>New Complaint</span>}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-3">
        <nav className="space-y-1">
          <NavItem href="/chat" icon={MessageSquare} label="Recent Chats" collapsed={collapsed} active={pathname === '/chat'} />
          <NavItem href="/dashboard" icon={FolderOpen} label="Resolution Hub" collapsed={collapsed} active={pathname === '/dashboard'} />
          <NavItem href="/archived" icon={Archive} label="Archived" collapsed={collapsed} active={pathname === '/archived'} />
          <NavItem href="/dashboard" icon={Users} label="Team Workspace" collapsed={collapsed} active={pathname === '/dashboard' /* Since it shares dashboard endpoint */} />
        </nav>
      </ScrollArea>

      <button
        onClick={onToggle}
        className="absolute -right-3 top-20 hidden md:flex items-center justify-center size-6 rounded-full bg-sidebar-accent border border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent/80 transition-colors"
      >
        {collapsed ? (
          <ChevronRight className="size-3" />
        ) : (
          <ChevronLeft className="size-3" />
        )}
      </button>
    </aside>
  )
}

function NavItem({
  href,
  icon: Icon,
  label,
  collapsed,
  active,
}: {
  href: string
  icon: React.ElementType
  label: string
  collapsed: boolean
  active?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
        active
          ? 'border border-[#22D3EE]/45 bg-sidebar-accent text-sidebar-foreground shadow-[0_0_14px_rgba(34,211,238,0.18)]'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground',
        collapsed && 'justify-center px-0'
      )}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  )
}

