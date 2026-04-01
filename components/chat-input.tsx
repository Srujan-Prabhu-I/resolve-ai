'use client'

import { useState, type FormEvent, KeyboardEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Mic, Paperclip, Send, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

type ChatInputProps = {
  onSend?: (message: string) => void
  isLoading?: boolean
}

export function ChatInput({ onSend, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState('')
  const [isFocused, setIsFocused] = useState(false)

  function handleSendAction() {
    const next = message.trim()
    if (!next || isLoading) return
    onSend?.(next)
    setMessage('')
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    handleSendAction()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSendAction()
    }
  }

  return (
    <div className="sticky bottom-0 px-4 lg:px-8 pb-6 pt-4 bg-gradient-to-t from-background via-background to-transparent z-10">
      <div className="max-w-3xl mx-auto">
        <form
          className={cn(
            'flex items-end gap-3 p-3 rounded-2xl border bg-card transition-all duration-200',
            isFocused
              ? 'border-primary/50 ring-2 ring-primary/20 glow'
              : 'border-border hover:border-border/80'
          )}
          onSubmit={handleSubmit}
        >
          {/* Attachment & Mic Buttons */}
          <div className="flex gap-1 pb-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 text-muted-foreground hover:text-foreground"
            >
              <Paperclip className="size-4" />
              <span className="sr-only">Attach file</span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-9 text-muted-foreground hover:text-foreground"
            >
              <Mic className="size-4" />
              <span className="sr-only">Voice input</span>
            </Button>
          </div>

          {/* Text Input */}
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onKeyDown={handleKeyDown}
            placeholder="Describe your issue in your own words..."
            rows={1}
            disabled={isLoading}
            className="flex-1 resize-none bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm leading-relaxed max-h-32 min-h-[2.25rem] py-2 disabled:opacity-50"
            style={{
              height: 'auto',
              overflowY: message.split('\n').length > 3 ? 'auto' : 'hidden',
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement
              target.style.height = 'auto'
              target.style.height = `${Math.min(target.scrollHeight, 128)}px`
            }}
          />

          {/* Send Button */}
          <Button
            type="submit"
            size="icon"
            disabled={!message.trim() || isLoading}
            className={cn(
              'size-9 rounded-xl transition-all duration-200',
              message.trim() && !isLoading
                ? 'bg-gradient-to-r from-[#06B6D4] to-[#22D3EE] text-[#0A0F1C] hover:brightness-110'
                : 'bg-muted text-muted-foreground'
            )}
          >
            {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            <span className="sr-only">Send message</span>
          </Button>
        </form>
        <p className="text-center text-xs text-muted-foreground mt-3">
          Resolve AI helps you create formal complaints. Always verify information before submitting.
        </p>
      </div>
    </div>
  )
}
