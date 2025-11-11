import FeedbackForm from "@/components/feedback-form"
import FeedbackDashboard from "@/components/feedback-dashboard"
import ChatAssistant from "@/components/chat-assistant"

export default function HomePage() {
  return (
    <main className="min-h-dvh pb-96">
      <header className="border-b">
        <div className="mx-auto max-w-5xl px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-pretty">Parent–University Engagement & Feedback Platform</h1>
            <p className="text-sm text-muted-foreground">
              Share feedback, see categorized insights, and chat with our assistant.
            </p>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-4 py-6 grid gap-6 md:grid-cols-2">
        <FeedbackForm />
        <FeedbackDashboard />
      </section>

      <ChatAssistant />
    </main>
  )
}
