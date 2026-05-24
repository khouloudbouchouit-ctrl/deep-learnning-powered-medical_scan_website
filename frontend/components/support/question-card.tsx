"use client"

import { useState } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { showSuccessToast, showErrorToast } from '@/lib/toast';
import { Lock, MessageCircle, Trash2, Send, User } from "lucide-react"
import { ProfilePicture } from "@/components/profile-picture"
import { AnswerCard } from "@/components/support/answer-card"
import { deleteQuestion, answerSupportMessage, getAnswersForMessage } from "@/utils/api"

export interface SupportQuestion {
  id: string
  title: string
  content: string
  is_private: boolean
  email: string
  message?: string
  user?: string
  user_name?: string
  creation_date?: string
}

export interface SupportAnswer {
  id: string
  content: string
  creation_date: string
  message: string
  user: {
    id: string
    name: string
    is_admin?: boolean
  }
}

interface QuestionCardProps {
  question: SupportQuestion
  isAdmin?: boolean
  isOwner?: boolean
  onDelete?: (id: string) => void
}

export function QuestionCard({ question, isAdmin = false, isOwner = false, onDelete }: QuestionCardProps) {
  
  const [answers, setAnswers] = useState<SupportAnswer[]>([])
  const [showAnswers, setShowAnswers] = useState(false)
  const [answerContent, setAnswerContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoadingAnswers, setIsLoadingAnswers] = useState(false)

  const handleDeleteQuestion = async () => {
    try {
      await deleteQuestion(question.id)
      showSuccessToast({
        title: "Question deleted",
        description: "Your question has been deleted successfully",
      })
      if (onDelete) {
        onDelete(question.id)
      }
    } catch (error) {
      showErrorToast({
        title: "Failed to delete question",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    }
  }

  const handleToggleAnswers = async () => {
    if (!showAnswers) {
      setIsLoadingAnswers(true)
      try {
        const data = await getAnswersForMessage(question.id)
        setAnswers(data)
      } catch (error) {
        showErrorToast({
          title: "Failed to load answers",
          description: error instanceof Error ? error.message : "An unexpected error occurred",
        })
      } finally {
        setIsLoadingAnswers(false)
      }
    }
    setShowAnswers(!showAnswers)
  }

  const handleSubmitAnswer = async () => {
    if (!answerContent.trim()) return

    setIsSubmitting(true)
    try {
      const data = await answerSupportMessage({
        message: question.id,
        content: answerContent,
      })

      // Add the new answer to the list
      setAnswers([...answers, data])
      setAnswerContent("")

      showSuccessToast({
        title: "Answer submitted",
        description: "Your answer has been submitted successfully",
      })
    } catch (error) {
      showErrorToast({
        title: "Failed to submit answer",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteAnswer = (answerId: string) => {
    setAnswers(answers.filter((answer) => answer.id !== answerId))
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return ""
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            {question.user ? (
              <ProfilePicture
                userId={question.user}
                firstName={question.user_name?.split(" ")[0] || "User"}
                lastName={question.user_name?.split(" ")[1] || ""}
                size="sm"
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
            )}
            <div>
              <CardTitle className="text-lg">{question.title}</CardTitle>
              <p className="text-sm text-muted-foreground">
                {question.user_name || question.email} • {formatDate(question.creation_date)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {question.is_private && (
              <Badge variant="outline" className="flex items-center gap-1">
                <Lock className="h-3 w-3" /> Private
              </Badge>
            )}
            {isOwner && (
              <Button variant="ghost" size="icon" onClick={handleDeleteQuestion}>
                <Trash2 className="h-4 w-4 text-red-500" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-wrap">{question.content}</p>
      </CardContent>
      <CardFooter className="flex flex-col items-start pt-0">
        <div className="w-full flex justify-between items-center">
          <Button variant="ghost" size="sm" className="flex items-center gap-1" onClick={handleToggleAnswers}>
            <MessageCircle className="h-4 w-4" />
            {showAnswers ? "Hide Answers" : "Show Answers"}
          </Button>
          <span className="text-sm text-muted-foreground">{answers.length} answers</span>
        </div>

        {showAnswers && (
          <div className="w-full mt-4">
            {isLoadingAnswers ? (
              <p className="text-sm text-muted-foreground">Loading answers...</p>
            ) : answers.length > 0 ? (
              <div className="space-y-4">
                {answers.map((answer) => (
                  <AnswerCard
                    key={answer.id}
                    answer={answer}
                    canDelete={isAdmin || answer.user.id === question.user}
                    onDelete={handleDeleteAnswer}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No answers yet</p>
            )}

            {isAdmin && (
              <div className="mt-4 space-y-2">
                <Textarea
                  placeholder="Write your answer..."
                  value={answerContent}
                  onChange={(e) => setAnswerContent(e.target.value)}
                  className="min-h-[100px]"
                />
                <Button
                  className="flex items-center gap-1"
                  onClick={handleSubmitAnswer}
                  disabled={isSubmitting || !answerContent.trim()}
                >
                  <Send className="h-4 w-4" />
                  {isSubmitting ? "Submitting..." : "Submit Answer"}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  )
}

