"use client"

import type React from "react"

import useSWR from "swr"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

type FeedbackEntry = {
  id: string
  parent_name: string
  student_name: string
  department: string
  message: string
  sentiment: "positive" | "negative" | "neutral"
  category: "Academics" | "Facilities" | "Administration" | "Hostel" | "General"
  routed_to: string
  created_at: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function SentimentBadge({ sentiment }: { sentiment: FeedbackEntry["sentiment"] }) {
  const styles: Record<FeedbackEntry["sentiment"], React.CSSProperties> = {
    positive: { backgroundColor: "var(--color-chart-2)", color: "var(--color-foreground)" },
    negative: { backgroundColor: "var(--color-destructive)", color: "var(--color-primary-foreground)" },
    neutral: { backgroundColor: "var(--color-muted)", color: "var(--color-muted-foreground)" },
  }
  return <Badge style={styles[sentiment]}>{sentiment}</Badge>
}

export default function FeedbackDashboard() {
  const { data, isLoading, error } = useSWR<FeedbackEntry[]>("/api/feedback", fetcher, { refreshInterval: 8000 })
  const items = data ?? []

  const sentimentCount = items.reduce(
    (acc, it) => {
      acc[it.sentiment] += 1
      return acc
    },
    { positive: 0, negative: 0, neutral: 0 } as Record<FeedbackEntry["sentiment"], number>,
  )

  const categoryCount = items.reduce(
    (acc, it) => {
      acc[it.category] = (acc[it.category] ?? 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  return (
    <div className="grid gap-4">
      <Card className="p-4">
        <h2 className="text-lg font-semibold mb-3">Feedback Overview</h2>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border p-3">
            <div className="text-sm mb-2">By Sentiment</div>
            <div className="flex gap-2 flex-wrap">
              <Badge style={{ backgroundColor: "var(--color-chart-2)" }}>Positive: {sentimentCount.positive}</Badge>
              <Badge style={{ backgroundColor: "var(--color-destructive)", color: "var(--color-primary-foreground)" }}>
                Negative: {sentimentCount.negative}
              </Badge>
              <Badge style={{ backgroundColor: "var(--color-muted)", color: "var(--color-muted-foreground)" }}>
                Neutral: {sentimentCount.neutral}
              </Badge>
            </div>
          </div>
          <div className="rounded-md border p-3">
            <div className="text-sm mb-2">By Category</div>
            <div className="flex gap-2 flex-wrap">
              {Object.entries(categoryCount).map(([cat, count]) => (
                <Badge key={cat} variant="secondary">
                  {cat}: {count}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <h3 className="text-base font-semibold mb-2">All Feedback</h3>
        {isLoading && <div className="text-sm text-muted-foreground">Loading feedback…</div>}
        {error && <div className="text-sm text-destructive-foreground">Failed to load feedback.</div>}
        <ul className="grid gap-3">
          {items.map((it) => (
            <li key={it.id} className="rounded-md border p-3">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="text-sm font-medium">
                  {it.parent_name} about {it.student_name} — {it.department}
                </div>
                <SentimentBadge sentiment={it.sentiment} />
              </div>
              <p className="text-sm text-pretty">{it.message}</p>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline">{it.category}</Badge>
                <Badge variant="secondary">Routed to: {it.routed_to}</Badge>
                <span className="text-xs text-muted-foreground ml-auto">
                  {new Date(it.created_at).toLocaleString()}
                </span>
              </div>
            </li>
          ))}
          {!isLoading && items.length === 0 && <div className="text-sm text-muted-foreground">No feedback yet.</div>}
        </ul>
      </Card>
    </div>
  )
}
