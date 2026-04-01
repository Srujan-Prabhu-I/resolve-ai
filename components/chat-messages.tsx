'use client'

import { useState, useRef, useEffect } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Bot, User, AlertTriangle, AlertCircle, Info, HelpCircle, Building2, ArrowRight, FileText, Loader2, Copy, Check, Download, ExternalLink, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  structured?: {
    needs_more_info?: boolean
    category?: string
    severity?: string
    summary?: string
    urgency_score?: number
    department?: string
    portal_name?: string
    next_steps?: string[]
    steps?: string[]
    website?: string
    alternative_links?: string[]
    questions?: string[]
    confidence?: number
    alternative_departments?: string[]
    escalation_level?: string
    location_used?: string
  }
}

// ... skipped down to actual render logic

function renderLocationBanner(message: Message) {
  if (message.structured?.location_used) {
    return (
      <div className="flex items-center gap-2 mt-4 text-xs font-medium text-blue-500/80 bg-blue-500/5 dark:bg-blue-500/10 px-3 py-1.5 rounded-full w-fit border border-blue-500/20">
        <CheckCircle2 className="w-3.5 h-3.5" />
        Intelligently routed based on location: <span className="text-blue-600 dark:text-blue-400 font-bold">{message.structured.location_used}</span>
      </div>
    )
  }
  return null
}

interface ChatMessagesProps {
  messages: Message[]
  isLoading?: boolean
  onSuggestionClick?: (suggestion: string) => void
}

export function ChatMessages({ messages, isLoading, onSuggestionClick }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  return (
    <div className="h-full w-full overflow-y-auto scroll-smooth px-4 lg:px-8">
      <div className="max-w-3xl mx-auto py-6 space-y-6 flex flex-col justify-end min-h-full">
        {messages.length === 0 && (
          <div className="text-center pt-16 space-y-4">
            <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-[#22D3EE]/10 border border-[#22D3EE]/20">
              <Bot className="size-7 text-[#22D3EE]" />
            </div>
            <h2 className="text-lg font-semibold">Welcome to Resolve AI</h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Describe your complaint in natural language. Our AI will classify it, assign priority, route it to the right department, and help you draft a formal complaint.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              {[
                'Garbage not being collected for a week in my street',
                'Water supply is irregular in my area',
                'My WiFi has been down for 3 days',
                'Street lights not working on my road',
              ].map((example) => (
                <button
                  key={example}
                  onClick={() => onSuggestionClick?.(example)}
                  className="text-xs text-[#22D3EE] bg-[#22D3EE]/10 hover:bg-[#22D3EE]/20 border border-[#22D3EE]/20 rounded-full px-3 py-1.5 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} onSuggestionClick={onSuggestionClick} />
        ))}
        {isLoading && (
          <div className="flex gap-3">
            <Avatar className="size-8 shrink-0 bg-secondary">
              <AvatarFallback className="bg-secondary text-secondary-foreground">
                <Bot className="size-4" />
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col gap-3 max-w-[85%]">
              <div className="rounded-2xl rounded-bl-md border border-border bg-card text-card-foreground px-4 py-3 text-sm leading-relaxed shadow-sm">
                <div className="flex gap-1 items-center h-5">
                  <span className="text-xs text-muted-foreground mr-2">Analyzing complaint...</span>
                  <div className="size-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.3s]" />
                  <div className="size-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:-0.15s]" />
                  <div className="size-1.5 rounded-full bg-muted-foreground animate-bounce" />
                </div>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} className="h-4" />
      </div>
    </div>
  )
}

function getSeverityDetails(severity?: string) {
  const sev = severity?.toLowerCase()
  if (sev === 'critical' || sev === 'high') return { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' }
  if (sev === 'medium') return { icon: AlertCircle, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' }
  return { icon: Info, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' }
}

function MessageBubble({ message, onSuggestionClick }: { message: Message, onSuggestionClick?: (s: string) => void }) {
  const isUser = message.role === 'user'
  const hasStructured = !!message.structured && (message.structured.category || message.structured.severity)
  const severityDetails = getSeverityDetails(message.structured?.severity)
  const SevIcon = severityDetails.icon

  return (
    <div className={cn('flex gap-3', isUser && 'flex-row-reverse')}>
      <Avatar className={cn('size-8 shrink-0', isUser ? 'bg-primary' : 'bg-secondary')}>
        <AvatarFallback className={cn(isUser ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground')}>
          {isUser ? <User className="size-4" /> : <Bot className="size-4" />}
        </AvatarFallback>
      </Avatar>
      <div className={cn('flex flex-col gap-2 max-w-[85%]', isUser && 'items-end')}>
        {/* Main message bubble */}
        <div
          className={cn(
            'rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm',
            isUser
              ? 'rounded-br-md bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] text-[#0A0F1C] shadow-[0_0_16px_rgba(34,211,238,0.20)]'
              : 'rounded-bl-md border border-border bg-card text-card-foreground'
          )}
        >
          {message.content}
        </div>

        {/* Structured data */}
        {hasStructured && !isUser && !message.structured?.needs_more_info && (
          <div className="space-y-3 w-full">
            {/* Badges row */}
            <div className="flex flex-wrap gap-2">
              {message.structured?.category && (
                <span className="inline-flex items-center rounded-md border border-border bg-muted/50 px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  <FolderIcon className="mr-1.5 size-3" />
                  {message.structured.category}
                </span>
              )}
              {message.structured?.severity && (
                <span className={cn("inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold", severityDetails.bg, severityDetails.color)}>
                  <SevIcon className="mr-1.5 size-3" />
                  {message.structured.severity}
                </span>
              )}
              {message.structured?.urgency_score != null && (
                <span className="inline-flex items-center rounded-md border border-purple-500/20 bg-purple-500/10 px-2.5 py-0.5 text-xs font-semibold text-purple-400">
                  <AlertCircle className="mr-1.5 size-3" />
                  Score: {message.structured.urgency_score}/10
                </span>
              )}
            </div>

            {/* Summary */}
            {message.structured?.summary && (
              <p className="text-xs text-muted-foreground">
                <span className="font-medium">Summary:</span> {message.structured.summary}
              </p>
            )}

            {/* Department routing card */}
            {message.structured?.department && (
              <div className="rounded-xl border border-[#22D3EE]/30 bg-[#22D3EE]/5 overflow-hidden shadow-sm">
                
                {/* File Complaint Online Header Panel */}
                <div className="bg-[#22D3EE]/10 border-b border-[#22D3EE]/20 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 text-[#22D3EE]">
                      <ExternalLink className="size-4" />
                      <span className="text-sm font-bold tracking-wide uppercase">File Complaint Online</span>
                    </div>
                    {message.structured?.confidence && (
                      <span className="inline-flex items-center rounded-full bg-background/60 px-2 py-0.5 text-[10px] font-bold text-[#22D3EE] border border-[#22D3EE]/30">
                        {Math.round(message.structured.confidence * 100)}% Match
                      </span>
                    )}
                  </div>
                  
                  {message.structured?.portal_name && message.structured?.website && (
                    <a 
                      href={message.structured.website} 
                      target="_blank" 
                      rel="noreferrer"
                      className="group flex items-center justify-between rounded-lg bg-[#22D3EE] p-3 text-[#0A0F1C] hover:bg-[#22D3EE]/90 transition-all shadow-[0_0_15px_rgba(34,211,238,0.25)] hover:shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">Open {message.structured.portal_name}</span>
                        <span className="text-[10px] font-medium opacity-80">{message.structured.website}</span>
                      </div>
                      <ArrowRight className="size-4 group-hover:translate-x-1 transition-transform" />
                    </a>
                  )}
                </div>

                <div className="p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Building2 className="size-4 text-muted-foreground" />
                      <span className="text-xs font-medium text-muted-foreground">Routed To: <span className="text-foreground">{message.structured.department}</span></span>
                    </div>
                  </div>
                  
                  {message.structured?.steps && message.structured.steps.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" />
                        Guided Instructions
                      </p>
                      <ol className="space-y-2 list-decimal list-outside ml-4 mt-2">
                        {message.structured.steps.map((step, i) => (
                          <li key={i} className="text-xs text-muted-foreground pl-1 leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
                
                {message.structured?.alternative_links && message.structured.alternative_links.length > 0 && (
                  <div className="bg-background/40 border-t border-[#22D3EE]/10 px-4 py-3 space-y-1.5">
                    <p className="text-[11px] font-medium text-foreground">Alternative Verification Links:</p>
                    <ul className="space-y-1 list-disc list-outside ml-3">
                      {message.structured.alternative_links.map((linkStr, i) => {
                        const isUrl = linkStr.includes('http');
                        return (
                          <li key={i} className="text-[10px] text-muted-foreground pl-1">
                            {isUrl ? (
                              <a href={linkStr.split(/https?:\/\//)[1] ? `https://${linkStr.split(/https?:\/\//)[1]}` : '#'} target="_blank" rel="noreferrer" className="text-[#22D3EE] hover:underline">
                                {linkStr}
                              </a>
                            ) : linkStr}
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {renderLocationBanner(message)}

            {/* Generate Complaint button */}
            {message.structured?.category && message.structured?.summary && (
              <GenerateComplaintButton
                category={message.structured.category}
                summary={message.structured.summary}
              />
            )}
          </div>
        )}

        {/* Suggestion chips */}
        {!isUser && message.structured?.questions?.length ? (
          <div className="flex flex-wrap gap-2 mt-1">
            {message.structured.questions.map((q, i) => (
              <button
                key={i}
                onClick={() => onSuggestionClick?.(q)}
                className="text-left text-xs text-[#22D3EE] bg-[#22D3EE]/10 hover:bg-[#22D3EE]/20 border border-[#22D3EE]/20 rounded-full px-3 py-1.5 transition-colors"
               >
                {q}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}

function GenerateComplaintButton({ category, summary }: { category: string; summary: string }) {
  const [draft, setDraft] = useState<{ subject: string; complaint_text: string } | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  async function handleGenerate() {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category,
          summary,
          details: summary,
        }),
      })
      const data = await res.json()
      if (data.ok) {
        setDraft({ subject: data.subject, complaint_text: data.complaint_text })
      } else {
        setError(data.error || 'Failed to generate complaint')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleCopy() {
    if (!draft) return
    const text = `Subject: ${draft.subject}\n\n${draft.complaint_text}`
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownloadPDF() {
    if (!draft) return
    
    // Create a simple printable window
    const printWindow = window.open('', '_blank')
    if (!printWindow) return
    
    // Write simple HTML structure formatted for printing
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Formal Complaint</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              line-height: 1.6; 
              padding: 40px; 
              max-width: 800px;
              margin: 0 auto;
              color: #111;
            }
            .header {
              border-bottom: 2px solid #ddd;
              padding-bottom: 10px;
              margin-bottom: 30px;
            }
            .subject { font-weight: bold; margin-bottom: 20px; }
            .content { white-space: pre-wrap; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>Formal Complaint Document</h2>
            <p>Generated by Resolve AI on ${new Date().toLocaleDateString()}</p>
          </div>
          <div class="subject">Subject: ${draft.subject}</div>
          <div class="content">${draft.complaint_text}</div>
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function(){ window.close(); }, 500);
            }
          </script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }

  if (draft) {
    return (
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="size-4 text-[#22D3EE]" />
            <span className="text-sm font-semibold">Formal Complaint Draft</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#22D3EE]/10 border border-[#22D3EE]/20 px-2.5 py-1 text-xs font-medium text-[#22D3EE] hover:bg-[#22D3EE]/20 transition-colors"
            >
              <Download className="size-3" />
              PDF
            </button>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              {copied ? <Check className="size-3 text-emerald-400" /> : <Copy className="size-3" />}
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="text-xs font-medium text-muted-foreground">Subject: {draft.subject}</div>
        <div className="rounded-md bg-muted/30 p-3 text-xs leading-relaxed text-card-foreground whitespace-pre-wrap max-h-48 overflow-y-auto">
          {draft.complaint_text}
        </div>
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={handleGenerate}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-3 py-2 text-xs font-medium text-[#22D3EE] hover:bg-[#22D3EE]/20 transition-colors disabled:opacity-50"
      >
        {loading ? <Loader2 className="size-3.5 animate-spin" /> : <FileText className="size-3.5" />}
        {loading ? 'Generating...' : 'Generate Formal Complaint'}
      </button>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  )
}

function FolderIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
    </svg>
  )
}
