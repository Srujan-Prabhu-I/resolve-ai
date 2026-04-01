'use client'

import { useState } from 'react'
import { ChatInput } from '@/components/chat-input'
import { ChatMessages, type Message } from '@/components/chat-messages'
import { ResolveHeader } from '@/components/resolve-header'
import { ResolveSidebar } from '@/components/resolve-sidebar'

export function ResolveLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)

  function clearMessages() {
    setMessages([])
    setMobileSidebarOpen(false)
  }

  async function handleSend(content: string) {
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: updatedMessages }),
      })

      const data = (await res.json()) as {
        message?: string
        needs_more_info?: boolean
        category?: string
        severity?: string
        summary?: string
        urgency_score?: number
        department?: string
        portal_name?: string
        steps?: string[]
        website?: string
        alternative_links?: string[]
        questions?: string[]
        confidence?: number
        alternative_departments?: string[]
        escalation_level?: string
        location_used?: string
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: data.message || 'AI service temporarily unavailable. Please try again.',
          structured: {
            needs_more_info: data.needs_more_info,
            category: data.category,
            severity: data.severity,
            summary: data.summary,
            urgency_score: data.urgency_score,
            department: data.department,
            portal_name: data.portal_name,
            steps: data.steps,
            website: data.website,
            alternative_links: data.alternative_links,
            questions: data.questions,
            confidence: data.confidence,
            alternative_departments: data.alternative_departments,
            escalation_level: data.escalation_level,
            location_used: data.location_used,
          }
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: 'Error connecting to AI service. Please try again.',
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="h-screen bg-background text-foreground flex flex-col overflow-hidden">
      <ResolveHeader onMenuClick={() => setMobileSidebarOpen((prev) => !prev)} />

      <div className="flex min-h-0 flex-1">
        <div className="hidden md:block">
          <ResolveSidebar
            collapsed={sidebarCollapsed}
            onToggle={() => setSidebarCollapsed((prev) => !prev)}
            onNewChat={clearMessages}
          />
        </div>

        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <div className="relative h-full w-72">
              <ResolveSidebar
                collapsed={false}
                onToggle={() => setMobileSidebarOpen(false)}
                onNewChat={clearMessages}
              />
            </div>
          </div>
        )}

        <main className="min-w-0 flex-1 flex flex-col">
          <div className="min-h-0 flex-1">
            <ChatMessages messages={messages} isLoading={isLoading} onSuggestionClick={handleSend} />
          </div>
          <ChatInput onSend={handleSend} isLoading={isLoading} />
        </main>
      </div>
    </div>
  )
}

