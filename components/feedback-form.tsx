"use client"

import type React from "react"

import { useState } from "react"
import useSWRMutation from "swr/mutation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { cn } from "@/lib/utils"
import { useSWRConfig } from "swr"

async function submitFeedback(_: string, { arg }: { arg: any }) {
  const res = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  })
  let data: any = null
  try {
    data = await res.json()
  } catch {
    // ignore json parse error; we'll still throw a useful message below
  }
  if (!res.ok) {
    throw new Error(data?.error ?? res.statusText ?? "Failed to submit feedback")
  }
  return data
}

export default function FeedbackForm() {
  const { toast } = useToast()
  const [parentName, setParentName] = useState("")
  const [studentName, setStudentName] = useState("")
  const [department, setDepartment] = useState("")
  const [message, setMessage] = useState("")

  const { trigger, isMutating } = useSWRMutation("/api/feedback", submitFeedback)
  const { mutate } = useSWRConfig()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      await trigger({
        parent_name: parentName.trim(),
        student_name: studentName.trim(),
        department: department.trim(),
        message: message.trim(),
      })
      mutate("/api/feedback")
      toast({ title: "Feedback recorded", description: "Thank you for your input." })
      setParentName("")
      setStudentName("")
      setDepartment("")
      setMessage("")
    } catch (err: any) {
      toast({
        title: "Submission failed",
        description: err?.message ?? "Something went wrong.",
        variant: "destructive",
      })
    }
  }

  return (
    <Card className="p-4">
      <h2 className="text-lg font-semibold mb-4">Submit Feedback</h2>
      <form onSubmit={onSubmit} className="grid gap-3">
        <div className="grid gap-2">
          <label htmlFor="parentName" className="text-sm">
            Parent Name
          </label>
          <Input
            id="parentName"
            value={parentName}
            onChange={(e) => setParentName(e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="studentName" className="text-sm">
            Student Name
          </label>
          <Input
            id="studentName"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Alice Doe"
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="department" className="text-sm">
            Department
          </label>
          <Input
            id="department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="Computer Science"
            required
          />
        </div>

        <div className="grid gap-2">
          <label htmlFor="message" className="text-sm">
            Feedback Message
          </label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="The faculty is supportive but hostel food quality needs improvement."
            className={cn("min-h-28")}
            required
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button
            type="submit"
            disabled={isMutating || !parentName.trim() || !studentName.trim() || !department.trim() || !message.trim()}
          >
            {isMutating ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      </form>
    </Card>
  )
}
