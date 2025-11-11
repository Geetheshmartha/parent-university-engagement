export type Sentiment = "positive" | "negative" | "neutral"
export type Category = "Academics" | "Facilities" | "Administration" | "Hostel" | "General"

export type FeedbackEntry = {
  id: string
  parent_name: string
  student_name: string
  department: string
  message: string
  sentiment: Sentiment
  category: Category
  routed_to: string
  created_at: string
}

// module-scoped store (resets on cold start)
const store: FeedbackEntry[] = []

export function getFeedback(): FeedbackEntry[] {
  // return newest first
  return [...store].sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
}

export function addFeedback(entry: FeedbackEntry) {
  store.push(entry)
}
