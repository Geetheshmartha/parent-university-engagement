import { NextResponse } from "next/server"
import { addFeedback, getFeedback, type FeedbackEntry, type Sentiment, type Category } from "@/lib/store"

function analyzeSentiment(text: string): Sentiment {
  const t = text.toLowerCase()
  const negWords = [
    "bad",
    "poor",
    "worse",
    "worst",
    "terrible",
    "issue",
    "problem",
    "concern",
    "delay",
    "late",
    "noisy",
    "dirty",
    "complain",
  ]
  const posWords = ["good", "great", "excellent", "supportive", "helpful", "improve", "improved", "happy", "satisfied"]
  let score = 0
  for (const w of posWords) if (t.includes(w)) score += 1
  for (const w of negWords) if (t.includes(w)) score -= 1
  if (score > 0) return "positive"
  if (score < 0) return "negative"
  return "neutral"
}

function classifyCategory(text: string): Category {
  const t = text.toLowerCase()
  if (/(faculty|professor|class|exam|course|grade|lecture|academic|syllabus)/.test(t)) return "Academics"
  if (/(hostel|dorm|mess|food|canteen|accommodation|room|housing)/.test(t)) return "Hostel"
  if (/(facility|facilities|infrastructure|wifi|library|lab|transport|bus|parking)/.test(t)) return "Facilities"
  if (/(admin|administration|office|admission|fees|finance|accounts|department|dean|hod)/.test(t))
    return "Administration"
  return "General"
}

function routeDepartment(category: Category, text: string): string {
  const t = text.toLowerCase()
  if (category === "Academics") return /hod|head/.test(t) ? "Department HoD" : "Academic Affairs"
  if (category === "Facilities")
    return /library/.test(t) ? "Library Services" : /lab/.test(t) ? "Lab Management" : "Facilities Management"
  if (category === "Hostel") return /food|mess|canteen/.test(t) ? "Hostel Mess" : "Hostel Management"
  if (category === "Administration") return /fees|finance|accounts/.test(t) ? "Finance Office" : "Administration Office"
  return "Student Services"
}

export async function GET() {
  return NextResponse.json(getFeedback())
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parent_name = (body?.parent_name ?? "").toString().trim()
    const student_name = (body?.student_name ?? "").toString().trim()
    const department = (body?.department ?? "").toString().trim()
    const message = (body?.message ?? "").toString().trim()

    if (!parent_name || !student_name || !department || !message) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const id = (globalThis as any)?.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)

    const sentiment = analyzeSentiment(message)
    const category = classifyCategory(message)
    const routed_to = routeDepartment(category, message)

    const entry: FeedbackEntry = {
      id,
      parent_name,
      student_name,
      department,
      message,
      sentiment,
      category,
      routed_to,
      created_at: new Date().toISOString(),
    }

    addFeedback(entry)

    return NextResponse.json({
      sentiment,
      category,
      routed_to,
      message: "Feedback recorded successfully.",
    })
  } catch (e) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  }
}
