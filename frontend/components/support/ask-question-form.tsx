"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { showSuccessToast, showErrorToast } from '@/lib/toast';
import { askSupportQuestion } from "@/utils/api"

interface AskQuestionFormProps {
  onQuestionSubmitted?: (question: any) => void
}

export function AskQuestionForm({ onQuestionSubmitted }: AskQuestionFormProps) {
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    email: "",
    is_private: false,
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSwitchChange = (checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      is_private: checked,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title.trim() || !formData.content.trim()) {
      showErrorToast({
        title: "Missing information",
        description: "Please provide both a title and content for your question",
      })
      return
    }

    setIsSubmitting(true)

    try {
      const question = await askSupportQuestion(formData)

      showSuccessToast({
        title: "Question submitted",
        description: "Your question has been submitted successfully",
      })

      // Reset form
      setFormData({
        title: "",
        content: "",
        email: "",
        is_private: false,
      })

      // Notify parent component
      if (onQuestionSubmitted) {
        onQuestionSubmitted(question)
      }
    } catch (error) {
      showErrorToast({
        title: "Failed to submit question",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ask a Question</CardTitle>
        <CardDescription>
          Submit your health-related questions and our team will respond as soon as possible
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Question Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="E.g., How to prepare for a blood test?"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Question Details</Label>
            <Textarea
              id="content"
              name="content"
              placeholder="Provide details about your question..."
              className="min-h-[150px]"
              value={formData.content}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email for Notifications (Optional)</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="your.email@example.com"
              value={formData.email}
              onChange={handleChange}
            />
            <p className="text-sm text-muted-foreground">We'll notify you when your question is answered</p>
          </div>

          <div className="flex items-center space-x-2">
            <Switch id="is_private" checked={formData.is_private} onCheckedChange={handleSwitchChange} />
            <Label htmlFor="is_private">Make this question private</Label>
          </div>
          <p className="text-sm text-muted-foreground">
            Private questions are only visible to you and our support team
          </p>
        </CardContent>
        <CardFooter>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Question"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  )
}

