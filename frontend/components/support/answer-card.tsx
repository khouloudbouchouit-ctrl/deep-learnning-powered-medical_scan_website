"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { showSuccessToast, showErrorToast } from '@/lib/toast';
import { Trash2, User, ShieldCheck } from "lucide-react"
import { ProfilePicture } from "@/components/profile-picture"
import type { SupportAnswer } from "@/components/support/question-card"
import { deleteAnswer } from "@/utils/api"

interface AnswerCardProps {
  answer: SupportAnswer
  canDelete?: boolean
  onDelete?: (id: string) => void
}

export function AnswerCard({ answer, canDelete = false, onDelete }: AnswerCardProps) {
  

  const handleDeleteAnswer = async () => {
    try {
      await deleteAnswer(answer.id)
      showSuccessToast({
        title: "Answer deleted",
        description: "The answer has been deleted successfully",
      })
      if (onDelete) {
        onDelete(answer.id)
      }
    } catch (error) {
      showErrorToast({
        title: "Failed to delete answer",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <Card className="bg-muted/50">
      <CardContent className="p-4">
        <div className="flex justify-between items-start">
          <div className="flex items-start gap-2">
            {answer.user.id ? (
              <ProfilePicture
                userId={answer.user.id}
                firstName={answer.user.name.split(" ")[0] || "User"}
                lastName={answer.user.name.split(" ")[1] || ""}
                size="sm"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="h-4 w-4 text-primary" />
              </div>
            )}
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-medium">{answer.user.name}</span>
                {answer.user.is_admin && (
                  <Badge variant="outline" className="flex items-center gap-1 text-xs">
                    <ShieldCheck className="h-3 w-3" /> Admin
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground">{formatDate(answer.creation_date)}</span>
              </div>
              <p className="whitespace-pre-wrap">{answer.content}</p>
            </div>
          </div>
          {canDelete && (
            <Button variant="ghost" size="icon" onClick={handleDeleteAnswer}>
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

