"use client"

import { useState, useEffect } from "react"
import { PatientLayout } from "@/components/patient-layout"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import {
  Search,
  Plus,
  X,
  HelpCircle,
  Clock,
  CheckCircle2,
  RefreshCw,
  Globe,
  User,
  ArrowRight,
  Sparkles,
  BookOpen,
  MessageSquare,
} from "lucide-react"
import { AskQuestionForm } from "@/components/support/ask-question-form"
import { QuestionCard, type SupportQuestion } from "@/components/support/question-card"
import { getSupportMessages } from "@/utils/api"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Separator } from "@/components/ui/separator"

export default function PatientSupportPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [showAskForm, setShowAskForm] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [questions, setQuestions] = useState<SupportQuestion[]>([])
  const [filteredQuestions, setFilteredQuestions] = useState<SupportQuestion[]>([])
  const [activeTab, setActiveTab] = useState("my-questions")
  const [statusFilter, setStatusFilter] = useState<"all" | "answered" | "pending">("all")

  useEffect(() => {
    loadQuestions()
  }, [])

  useEffect(() => {
    filterQuestions()
  }, [searchQuery, questions, statusFilter, activeTab])

  const filterQuestions = () => {
    let filtered = [...questions]

    // Filter by tab
    if (activeTab === "public-questions") {
      filtered = filtered.filter((q) => !q.is_private)
    }

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (q) => q.title.toLowerCase().includes(query) || q.content.toLowerCase().includes(query),
      )
    }

    setFilteredQuestions(filtered)
  }

  const loadQuestions = async () => {
    setIsLoading(true)
    try {
      const data = await getSupportMessages(true) // Include private questions for the patient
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

  const handleQuestionSubmitted = (question: SupportQuestion) => {
    setQuestions([question, ...questions])
    setShowAskForm(false)
    showSuccessToast({
      title: "Question submitted",
      description: "Your question has been submitted successfully.",
    })
  }

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const getPublicCount = () => {
    return questions.filter((q) => !q.is_private).length
  }

  const getAnsweredCount = () => {
    return questions.filter((q) => q.message).length
  }

  const getPendingCount = () => {
    return questions.filter((q) => !q.message).length
  }

  return (
    <PatientLayout>
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-300 mb-8">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,rgba(255,255,255,0.1),rgba(255,255,255,0.5))]"></div>
          <div className="relative p-8 md:p-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="max-w-xl">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white mb-3">
                  Healthcare Support Center
                </h1>
                <p className="text-blue-100 text-lg">
                  Get personalized answers to your health questions from our medical experts
                </p>
              </div>
              <Button
                onClick={() => setShowAskForm(!showAskForm)}
                size="lg"
                className={`${
                  showAskForm ? "bg-white/20 text-white hover:bg-white/30" : "bg-white text-blue-600 hover:bg-blue-50"
                } shadow-lg transition-all duration-200 font-medium`}
              >
                {showAskForm ? (
                  <>
                    <X className="h-4 w-4 mr-2" /> Cancel Question
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 mr-2" /> Ask a Question
                  </>
                )}
              </Button>
            </div>

            {!showAskForm && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center">
                  <div className="rounded-full bg-white/20 p-2 mr-3">
                    <MessageSquare className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Total Questions</p>
                    <p className="text-white text-xl font-bold">{questions.length}</p>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center">
                  <div className="rounded-full bg-white/20 p-2 mr-3">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Answered</p>
                    <p className="text-white text-xl font-bold">{getAnsweredCount()}</p>
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 flex items-center">
                  <div className="rounded-full bg-white/20 p-2 mr-3">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-medium">Pending</p>
                    <p className="text-white text-xl font-bold">{getPendingCount()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {showAskForm ? (
          <Card className="border-blue-100 shadow-md mb-8 animate-in fade-in-50 duration-300">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-blue-100">
              <CardTitle className="text-blue-800 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-500" />
                Ask Our Healthcare Experts
              </CardTitle>
              <CardDescription className="text-blue-700">
                Our team of medical professionals will answer your question within 24-48 hours
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <AskQuestionForm onQuestionSubmitted={handleQuestionSubmitted} />
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Search and Filter Section */}
            <div className="flex flex-col md:flex-row gap-4 mb-6 items-start md:items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search questions..."
                  className="pl-10 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <Button variant="outline" size="sm" onClick={loadQuestions} className="flex items-center gap-1">
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
              </div>
            </div>

            {/* Tabs Section */}
            <Card className="border-gray-200 shadow-md mb-8 overflow-hidden">
              <Tabs defaultValue="my-questions" className="w-full" onValueChange={(value) => setActiveTab(value)}>
                <div className="border-b border-gray-200 bg-gray-50">
                  <TabsList className="h-auto p-0 bg-transparent border-b-0">
                    <TabsTrigger
                      value="my-questions"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600"
                    >
                      <User className="h-4 w-4 mr-2" />
                      My Questions
                      <Badge className="ml-2 bg-blue-100 text-blue-700 hover:bg-blue-100">{questions.length}</Badge>
                    </TabsTrigger>
                    <TabsTrigger
                      value="public-questions"
                      className="data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600"
                    >
                      <Globe className="h-4 w-4 mr-2" />
                      Public Questions
                      <Badge className="ml-2 bg-blue-100 text-blue-700 hover:bg-blue-100">{getPublicCount()}</Badge>
                    </TabsTrigger>
                  </TabsList>
                </div>

                <TabsContent value="my-questions" className="p-0 mt-0">
                  <div className="p-4">
                    {isLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Card key={i} className="border border-gray-200 overflow-hidden">
                            <CardHeader className="pb-2 bg-gray-50">
                              <Skeleton className="h-6 w-3/4 mb-2" />
                              <Skeleton className="h-4 w-1/4" />
                            </CardHeader>
                            <CardContent className="py-4">
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-2/3" />
                            </CardContent>
                            <CardFooter className="border-t py-3 flex justify-between bg-gray-50">
                              <Skeleton className="h-4 w-1/4" />
                              <Skeleton className="h-8 w-24" />
                            </CardFooter>
                          </Card>
                        ))}
                      </div>
                    ) : filteredQuestions.length > 0 ? (
                      <div className="space-y-4">
                        {filteredQuestions.map((question) => (
                          <QuestionCard
                            key={question.id}
                            question={question}
                            isOwner={true}
                            onDelete={handleDeleteQuestion}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                          <HelpCircle className="h-8 w-8 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-medium mb-2">No Questions Found</h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                          {searchQuery
                            ? "No questions match your search criteria. Try a different search term."
                            : "You haven't asked any questions yet. Get started by asking your first question."}
                        </p>
                        {searchQuery ? (
                          <Button variant="outline" onClick={() => setSearchQuery("")}>
                            Clear Search
                          </Button>
                        ) : (
                          <Button
                            onClick={() => setShowAskForm(true)}
                            className="bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <Plus className="h-4 w-4 mr-2" />
                            Ask Your First Question
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="public-questions" className="p-0 mt-0">
                  <div className="p-4">
                    {isLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Card key={i} className="border border-gray-200 overflow-hidden">
                            <CardHeader className="pb-2 bg-gray-50">
                              <Skeleton className="h-6 w-3/4 mb-2" />
                              <Skeleton className="h-4 w-1/4" />
                            </CardHeader>
                            <CardContent className="py-4">
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-full mb-2" />
                              <Skeleton className="h-4 w-2/3" />
                            </CardContent>
                            <CardFooter className="border-t py-3 bg-gray-50">
                              <Skeleton className="h-4 w-1/4" />
                            </CardFooter>
                          </Card>
                        ))}
                      </div>
                    ) : filteredQuestions.filter((q) => !q.is_private).length > 0 ? (
                      <div className="space-y-4">
                        {filteredQuestions
                          .filter((q) => !q.is_private)
                          .map((question) => (
                            <QuestionCard key={question.id} question={question} isOwner={false} />
                          ))}
                      </div>
                    ) : (
                      <div className="text-center py-12 bg-gray-50 rounded-lg">
                        <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                          <Globe className="h-8 w-8 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-medium mb-2">No Public Questions</h3>
                        <p className="text-gray-600 mb-6 max-w-md mx-auto">
                          {searchQuery
                            ? "No public questions match your search criteria. Try a different search term."
                            : "There are no public questions available at the moment."}
                        </p>
                        {searchQuery && (
                          <Button variant="outline" onClick={() => setSearchQuery("")}>
                            Clear Search
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </Card>

            {/* FAQ Section */}
            <div className="grid md:grid-cols-2 gap-8 mb-8">
              <Card className="border-gray-200 shadow-md overflow-hidden">
                <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-cyan-50">
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-blue-600" />
                    Frequently Asked Questions
                  </CardTitle>
                  <CardDescription>Common questions about our support system</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="item-1" className="border-b px-4">
                      <AccordionTrigger className="py-4 text-left hover:no-underline">
                        <span className="font-medium">How quickly will my question be answered?</span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-gray-600">
                        We aim to answer all questions within 24-48 hours. Urgent medical questions may be answered
                        sooner. You'll receive a notification when your question has been answered.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2" className="border-b px-4">
                      <AccordionTrigger className="py-4 text-left hover:no-underline">
                        <span className="font-medium">Can I ask private health questions?</span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-gray-600">
                        Yes, you can mark your question as private when submitting. Private questions are only visible
                        to you and our healthcare team. This is recommended for sensitive health concerns.
                      </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3" className="px-4">
                      <AccordionTrigger className="py-4 text-left hover:no-underline">
                        <span className="font-medium">Who answers my questions?</span>
                      </AccordionTrigger>
                      <AccordionContent className="pb-4 text-gray-600">
                        Our team of licensed healthcare professionals, including doctors, nurses, and specialists,
                        answer all questions. Each response is reviewed for accuracy before being sent to you.
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </CardContent>
              </Card>

              <Card className="border-gray-200 shadow-md overflow-hidden">
                <CardHeader className="border-b bg-gradient-to-r from-blue-50 to-cyan-50">
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    How It Works
                  </CardTitle>
                  <CardDescription>Understanding our support process</CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        1
                      </div>
                      <div>
                        <h3 className="font-medium mb-1">Ask Your Question</h3>
                        <p className="text-gray-600 text-sm">
                          Submit your health-related question using our simple form. You can choose to make it private
                          or public.
                        </p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        2
                      </div>
                      <div>
                        <h3 className="font-medium mb-1">Expert Review</h3>
                        <p className="text-gray-600 text-sm">
                          Our healthcare professionals review your question and prepare a detailed response.
                        </p>
                      </div>
                    </div>
                    <Separator />
                    <div className="flex gap-4">
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        3
                      </div>
                      <div>
                        <h3 className="font-medium mb-1">Get Your Answer</h3>
                        <p className="text-gray-600 text-sm">
                          Receive a notification when your answer is ready. You can review it and ask follow-up
                          questions if needed.
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="bg-gray-50 border-t">
                  <Button
                    onClick={() => setShowAskForm(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Ask a Question Now
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </>
        )}
      </div>
    </PatientLayout>
  )
}
