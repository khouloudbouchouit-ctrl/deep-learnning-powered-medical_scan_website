"use client"

import { useState, useEffect } from "react"
import { PatientLayout } from "@/components/patient-layout"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { showErrorToast } from "@/lib/toast"
import { FileText, Search, Calendar, FileBarChart2, Folder, AlertCircle } from "lucide-react"
import { MedicalRecordCard } from "@/components/medical-record-card"
import { getMedicalRecords, type MedicalRecord } from "@/utils/api"
import { useRouter } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function MedicalFolderPage() {
  const router = useRouter()

  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [filteredRecords, setFilteredRecords] = useState<MedicalRecord[]>([])
  const [activeTab, setActiveTab] = useState("all")
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest")

  useEffect(() => {
    loadMedicalRecords()
  }, [])

  useEffect(() => {
    filterRecords()
  }, [searchQuery, records, activeTab, sortOrder])

  const filterRecords = () => {
    let filtered = [...records]

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (record) => record.type.toLowerCase().includes(query) || record.description.toLowerCase().includes(query),
      )
    }

    // Filter by tab
    if (activeTab !== "all") {
      filtered = filtered.filter((record) => record.type.toLowerCase() === activeTab.toLowerCase())
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.date).getTime()
      const dateB = new Date(b.date).getTime()
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB
    })

    setFilteredRecords(filtered)
  }

  const loadMedicalRecords = async () => {
    setIsLoading(true)
    try {
      const data = await getMedicalRecords()
      setRecords(data)
      setFilteredRecords(data)
    } catch (error) {
      showErrorToast({
        title: "Failed to load medical records",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAIAnalysis = (recordId: string) => {
    router.push(`/patient/ai-analysis?recordId=${recordId}`)
  }

  // Get unique record types for tabs
  const recordTypes = ["all", ...new Set(records.map((record) => record.type.toLowerCase()))]

  // Count records by type
  const getRecordCountByType = (type: string) => {
    if (type === "all") return records.length
    return records.filter((record) => record.type.toLowerCase() === type.toLowerCase()).length
  }

  return (
    <PatientLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-2xl p-8 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-violet-900">Medical Records</h1>
              <p className="text-violet-700 mt-2 max-w-2xl">
                Access and review your complete medical history, test results, and healthcare documentation
              </p>
            </div>
            <div className="flex gap-3">
              <Select value={sortOrder} onValueChange={(value) => setSortOrder(value as "newest" | "oldest")}>
                <SelectTrigger className="w-[180px] bg-white/80 backdrop-blur-sm">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-violet-100 rounded-full p-3">
                  <Folder className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Records</p>
                  <p className="text-2xl font-bold">{records.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-blue-100 rounded-full p-3">
                  <FileBarChart2 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Lab Results</p>
                  <p className="text-2xl font-bold">{getRecordCountByType("lab")}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-emerald-100 rounded-full p-3">
                  <Calendar className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Consultations</p>
                  <p className="text-2xl font-bold">{getRecordCountByType("consultation")}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-amber-100 rounded-full p-3">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">New Records</p>
                  <p className="text-2xl font-bold">
                    {
                      records.filter((r) => {
                        const recordDate = new Date(r.creation_date); // Use the correct field
                        const thirtyDaysAgo = new Date();
                        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                        return recordDate >= thirtyDaysAgo;
                      }).length
                    }
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="search"
              placeholder="Search records by type or description..."
              className="pl-10 border-gray-200 focus:border-violet-500 focus:ring-violet-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {searchQuery && (
              <Button variant="outline" onClick={() => setSearchQuery("")}>
                Clear Search
              </Button>
            )}
          </div>
        </div>

        {/* Tabs and Records Section */}
        <Card className="border-0 shadow-sm mb-8 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <CardHeader className="bg-gray-50 border-b border-gray-200 pb-0">
              <TabsList className="bg-transparent h-auto p-0 mb-0">
                <div className="flex overflow-x-auto pb-2 scrollbar-hide">
                  {recordTypes.map((type) => (
                    <TabsTrigger
                      key={type}
                      value={type}
                      className="data-[state=active]:border-b-2 data-[state=active]:border-violet-600 data-[state=active]:text-violet-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600 capitalize"
                    >
                      {type === "all" ? "All Records" : type}
                      <Badge className="ml-2 bg-gray-100 text-gray-700 hover:bg-gray-100">
                        {getRecordCountByType(type)}
                      </Badge>
                    </TabsTrigger>
                  ))}
                </div>
              </TabsList>
            </CardHeader>

            <CardContent className="p-6">
              <TabsContent value={activeTab} className="mt-0 space-y-6">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i} className="border border-gray-100 shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex gap-4">
                            <Skeleton className="h-14 w-14 rounded" />
                            <div className="space-y-2 flex-1">
                              <Skeleton className="h-5 w-1/3" />
                              <Skeleton className="h-4 w-2/3" />
                              <div className="flex gap-2">
                                <Skeleton className="h-4 w-20" />
                                <Skeleton className="h-4 w-20" />
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredRecords.length > 0 ? (
                  <div className="space-y-4">
                    {filteredRecords.map((record) => (
                      <MedicalRecordCard
                        key={record.id}
                        record={record}
                        onAIScan={handleAIAnalysis}
                        showAiScanButton={true}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-gray-50 rounded-lg">
                    <div className="mx-auto w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-10 w-10 text-violet-600" />
                    </div>
                    <h3 className="text-xl font-medium mb-2">No Medical Records Found</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                      {searchQuery
                        ? "No records match your search criteria. Try a different search term."
                        : "You don't have any medical records yet. They will appear here after your appointments."}
                    </p>
                    {searchQuery && (
                      <Button variant="outline" onClick={() => setSearchQuery("")}>
                        Clear Search
                      </Button>
                    )}
                  </div>
                )}
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </PatientLayout>
  )
}
