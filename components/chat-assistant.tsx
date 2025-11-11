"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"

type Message = { role: "user" | "assistant"; content: string }

export default function ChatAssistant() {
  const [open, setOpen] = useState(true)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, open])

  async function send() {
    const text = input.trim()
    if (!text) return
    setInput("")
    setLoading(true)
    const next = [...messages, { role: "user", content: text } as Message]
    setMessages(next)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
      })

      if (!res.ok) {
        setLoading(false)
        return
      }

      const data = await res.json().catch(() => ({}) as any)
      const content = typeof data?.text === "string" ? data.text : ""

      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            content ||
            "I'm here to help. Please ask about departments, fees, admissions, policies, or any university-related questions.",
        },
      ])
    } catch (e) {
      console.log("[v0] Error:", e)
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "I'm here to help. Please ask about departments, fees, admissions, policies, or any university-related questions.",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="flex flex-col items-end gap-2">
        {open && (
          <Card className="w-[min(92vw,360px)] h-[60vh] p-3 flex flex-col bg-card text-card-foreground border border-border shadow-md rounded-md">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">University Assistant</div>
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
            <div className="mt-2 flex-1 overflow-y-auto pr-1" aria-live="polite">
              <div className="grid gap-2">
                {messages.map((m, idx) => (
                  <div key={idx} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                    <div
                      className={
                        "rounded-md px-3 py-2 text-sm max-w-[80%] whitespace-pre-wrap " +
                        (m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")
                      }
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
                <div ref={endRef} />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && send()}
                placeholder="Ask about admissions, fees, departments..."
                disabled={loading}
              />
              <Button onClick={send} disabled={loading}>
                {loading ? "..." : "Send"}
              </Button>
            </div>
          </Card>
        )}
        {!open && <Button onClick={() => setOpen(true)}>Open Assistant</Button>}
      </div>
    </div>
  )
}
