"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { showErrorToast } from "@/lib/toast"
import { Search, MessageSquare, Lock, RefreshCw, AlertCircle, CheckCircle2, Filter } from "lucide-react"
import { QuestionCard, type SupportQuestion } from "@/components/support/question-card"
import { getSupportMessages } from "@/utils/api"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"

export default function LabSupportPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [questions, setQuestions] = useState<SupportQuestion[]>([])
  const [filteredQuestions, setFilteredQuestions] = useState<SupportQuestion[]>([])

  useEffect(() => {
    loadQuestions()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredQuestions(questions)
    } else {
      const query = searchQuery.toLowerCase()
      setFilteredQuestions(
        questions.filter((q) => q.title.toLowerCase().includes(query) || q.content.toLowerCase().includes(query)),
      )
    }
  }, [searchQuery, questions])

  const loadQuestions = async () => {
    setIsLoading(true)
    try {
      const data = await getSupportMessages(true) // Include private questions for admin
      setQuestions(data)
      setFilteredQuestions(data)
    } catch (error) {
      showErrorToast({
        title: "Failed to load questions",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate statistics
  const totalQuestions = questions.length
  const unansweredCount = questions.filter((q) => !q.message).length
  const privateCount = questions.filter((q) => q.is_private).length
  const answeredCount = questions.filter((q) => q.message).length

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Support Management</h1>
            <p className="text-muted-foreground">Manage and respond to patient questions</p>
          </div>
          <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={loadQuestions}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Questions</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? <Skeleton className="h-8 w-16" /> : totalQuestions}</div>
              <p className="text-xs text-muted-foreground">All support inquiries</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unanswered</CardTitle>
              <AlertCircle className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isLoading ? <Skeleton className="h-8 w-16" /> : unansweredCount}
              </div>
              <p className="text-xs text-muted-foreground">Pending responses</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Answered</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? <Skeleton className="h-8 w-16" /> : answeredCount}</div>
              <p className="text-xs text-muted-foreground">Resolved inquiries</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Private</CardTitle>
              <Lock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{isLoading ? <Skeleton className="h-8 w-16" /> : privateCount}</div>
              <p className="text-xs text-muted-foreground">Confidential inquiries</p>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="relative w-full sm:max-w-sm">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search questions..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="ml-auto">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSearchQuery("")}>Clear filters</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchQuery("urgent")}>Urgent questions</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSearchQuery("medication")}>Medication related</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Card>
          <CardContent className="p-0">
            <Tabs defaultValue="unanswered" className="w-full">
              <div className="border-b px-4">
                <TabsList className="h-12">
                  <TabsTrigger value="unanswered" className="data-[state=active]:bg-background">
                    <AlertCircle className="mr-2 h-4 w-4 text-amber-500" />
                    Unanswered
                    {unansweredCount > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {unansweredCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="all-questions" className="data-[state=active]:bg-background">
                    <MessageSquare className="mr-2 h-4 w-4" />
                    All Questions
                  </TabsTrigger>
                  <TabsTrigger value="private" className="data-[state=active]:bg-background">
                    <Lock className="mr-2 h-4 w-4" />
                    Private
                    {privateCount > 0 && (
                      <Badge variant="secondary" className="ml-2">
                        {privateCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="unanswered" className="p-4 pt-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <Skeleton className="h-6 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-full mb-1" />
                          <Skeleton className="h-4 w-2/3" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredQuestions.filter((q) => !q.message).length > 0 ? (
                  <div className="space-y-4">
                    {filteredQuestions
                      .filter((q) => !q.message)
                      .map((question) => (
                        <QuestionCard key={question.id} question={question} isAdmin={true} />
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-green-500 mb-4" />
                    <h3 className="text-lg font-medium">All caught up!</h3>
                    <p className="text-muted-foreground">There are no unanswered questions at the moment.</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="all-questions" className="p-4 pt-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <Skeleton className="h-6 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-full mb-1" />
                          <Skeleton className="h-4 w-2/3" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredQuestions.length > 0 ? (
                  <div className="space-y-4">
                    {filteredQuestions.map((question) => (
                      <QuestionCard key={question.id} question={question} isAdmin={true} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">No questions found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filters.</p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="private" className="p-4 pt-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i}>
                        <CardContent className="p-4">
                          <Skeleton className="h-6 w-3/4 mb-2" />
                          <Skeleton className="h-4 w-full mb-1" />
                          <Skeleton className="h-4 w-2/3" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredQuestions.filter((q) => q.is_private).length > 0 ? (
                  <div className="space-y-4">
                    {filteredQuestions
                      .filter((q) => q.is_private)
                      .map((question) => (
                        <QuestionCard key={question.id} question={question} isAdmin={true} />
                      ))}
                  </div>
                ) : (
                  <div className="text-center py-10">
                    <Lock className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium">No private questions</h3>
                    <p className="text-muted-foreground">There are no private questions at the moment.</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
