"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import {
  FileText,
  Upload,
  Calendar,
  Clock,
  CheckCircle,
  User,
  Mail,
  AlertTriangle,
} from "lucide-react"
import { getAdminAppointments, type Appointment } from "@/utils/api"
import { format, subMonths } from "date-fns"
import { UploadMedicalRecord } from "@/components/upload-medical-record"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function LabMedicalFolderPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [filteredAppointments, setFilteredAppointments] = useState<Appointment[]>([])
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest")

  useEffect(() => {
    loadFinishedAppointments()
  }, [])

  useEffect(() => {
    filterAppointments()
  }, [searchQuery, appointments, activeTab, sortOrder])

  const filterAppointments = () => {
    let filtered = [...appointments]

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (appointment) =>
          appointment.type.toLowerCase().includes(query) ||
          (appointment.user?.name || "").toLowerCase().includes(query) ||
          appointment.email.toLowerCase().includes(query),
      )
    }

    // Filter by tab
    if (activeTab === "finished") {
      filtered = filtered.filter((appointment) => appointment.state === "F")
    } else if (activeTab === "done") {
      filtered = filtered.filter((appointment) => appointment.state === "D")
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.appointment_date).getTime()
      const dateB = new Date(b.appointment_date).getTime()
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB
    })

    setFilteredAppointments(filtered)
  }

  const loadFinishedAppointments = async () => {
    setIsLoading(true)
    try {
      // Get appointments from the last 6 months
      const startDate = format(subMonths(new Date(), 6), "yyyy-MM-dd")
      const endDate = format(new Date(), "yyyy-MM-dd")

      const data = await getAdminAppointments({
        start_date: startDate,
        end_date: endDate,
      })

      // Filter only finished and done appointments
      const finishedAppointments = data.filter((appointment) => appointment.state === "F" || appointment.state === "D")

      setAppointments(finishedAppointments)
      setFilteredAppointments(finishedAppointments)
    } catch (error) {
      showErrorToast({
        title: "Failed to load appointments",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const refreshAppointments = async () => {
    setIsRefreshing(true)
    try {
      await loadFinishedAppointments()
      showSuccessToast({
        title: "Appointments refreshed",
        description: "The appointment list has been updated",
      })
    } catch (error) {
      showErrorToast({
        title: "Failed to refresh appointments",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsRefreshing(false)
    }
  }

  const handleUploadSuccess = () => {
    setSelectedAppointmentId(null)
    loadFinishedAppointments()
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // Get counts for the tabs
  const finishedCount = appointments.filter((a) => a.state === "F").length
  const doneCount = appointments.filter((a) => a.state === "D").length
  const totalCount = appointments.length

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-teal-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-teal-900">Medical Folder</h1>
              <p className="text-teal-700 mt-1">Upload and manage medical records for completed appointments</p>
            </div>
        
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="bg-white border-teal-200">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-teal-100 flex items-center justify-center">
                  <FileText className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Records</p>
                  <p className="text-2xl font-bold">{totalCount}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-teal-600" onClick={() => setActiveTab("all")}>
                View All
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border-amber-200">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Pending Upload</p>
                  <p className="text-2xl font-bold">{finishedCount}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-amber-600" onClick={() => setActiveTab("finished")}>
                View Pending
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-white border-green-200">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{doneCount}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" className="text-green-600" onClick={() => setActiveTab("done")}>
                View Completed
              </Button>
            </CardContent>
          </Card>
        </div>

   

        {/* Tabs Section */}
        <Card className="border-gray-200 shadow-sm mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-gray-200">
              <TabsList className="h-auto p-0 bg-transparent border-b-0">
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-teal-600 data-[state=active]:text-teal-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  All Records
                  <Badge className="ml-2 bg-gray-100 text-gray-700 hover:bg-gray-100">{totalCount}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="finished"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-teal-600 data-[state=active]:text-teal-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600"
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Pending Upload
                  <Badge className="ml-2 bg-gray-100 text-gray-700 hover:bg-gray-100">{finishedCount}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="done"
                  className="data-[state=active]:border-b-2 data-[state=active]:border-teal-600 data-[state=active]:text-teal-700 data-[state=active]:shadow-none rounded-none border-b-2 border-transparent px-6 py-3 text-gray-600"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Completed
                  <Badge className="ml-2 bg-gray-100 text-gray-700 hover:bg-gray-100">{doneCount}</Badge>
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value={activeTab} className="p-0 mt-0">
              <div className="p-4">
                {isLoading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <Card key={i} className="border border-gray-200">
                        <CardContent className="pt-6">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="space-y-2 w-full">
                              <Skeleton className="h-6 w-1/3 mb-2" />
                              <Skeleton className="h-4 w-1/2 mb-2" />
                              <Skeleton className="h-4 w-1/4" />
                            </div>
                            <div className="flex gap-2">
                              <Skeleton className="h-9 w-32" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : filteredAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {filteredAppointments.map((appointment) => (
                      <Card key={appointment.id} className="border-gray-200 hover:border-teal-200 transition-colors">
                        <CardContent className="pt-6">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <FileText className="h-5 w-5 text-teal-600" />
                                <h3 className="text-xl font-bold">{appointment.type}</h3>
                                <Badge
                                  className={
                                    appointment.state === "F"
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-green-100 text-green-800"
                                  }
                                >
                                  {appointment.state === "F" ? "Pending Upload" : "Completed"}
                                </Badge>
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                <div className="flex items-center gap-1">
                                  <User className="h-4 w-4 text-gray-500" />
                                  <span className="text-sm">
                                    {!appointment.is_walk_in ? appointment.user?.name : "Walk-in Patient"}
                                  </span>
                                </div>
                                {appointment.email && (
                                  <div className="flex items-center gap-1">
                                    <Mail className="h-4 w-4 text-gray-500" />
                                    <span className="text-sm">{appointment.email}</span>
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4 text-teal-600" />
                                  <span className="text-sm">{formatDate(appointment.appointment_date)}</span>
                                </div>
                                <div className="flex items-center gap-1">
                                  <Clock className="h-4 w-4 text-teal-600" />
                                  <span className="text-sm">{formatTime(appointment.appointment_date)}</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              {appointment.state === "F" && (
                                <Button
                                  variant={selectedAppointmentId === appointment.id ? "outline" : "default"}
                                  size="sm"
                                  className={
                                    selectedAppointmentId === appointment.id
                                      ? "border-red-200 text-red-700 hover:bg-red-50"
                                      : "bg-teal-600 hover:bg-teal-700"
                                  }
                                  onClick={() =>
                                    setSelectedAppointmentId(
                                      selectedAppointmentId === appointment.id ? null : appointment.id,
                                    )
                                  }
                                >
                                  {selectedAppointmentId === appointment.id ? (
                                    <>Cancel</>
                                  ) : (
                                    <>
                                      <Upload className="h-4 w-4 mr-2" /> Upload Medical Record
                                    </>
                                  )}
                                </Button>
                              )}
                            </div>
                          </div>

                          {selectedAppointmentId === appointment.id && (
                            <div className="mt-6 p-4 border border-teal-200 rounded-lg bg-teal-50">
                              <h4 className="text-lg font-medium text-teal-800 mb-4">Upload Medical Record</h4>
                              <UploadMedicalRecord appointmentId={appointment.id} onSuccess={handleUploadSuccess} />
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-gray-50 rounded-lg">
                    <div className="mx-auto w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mb-4">
                      <FileText className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-lg font-medium mb-2">No Appointments Found</h3>
                    <p className="text-gray-500 mb-6 max-w-md mx-auto">
                      {searchQuery
                        ? "No appointments match your search criteria. Try adjusting your filters."
                        : activeTab === "finished"
                          ? "There are no appointments pending medical record upload."
                          : activeTab === "done"
                            ? "There are no appointments with completed medical records."
                            : "There are no finished appointments that need medical records."}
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

        {/* Help Section */}
        <div className="grid gap-6 md:grid-cols-3 mb-8">
          <Card className="border-gray-200 hover:border-teal-200 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center">
                  <Upload className="h-4 w-4 text-teal-600" />
                </div>
                Upload Process
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">
                Upload medical records for finished appointments to complete the patient's medical folder.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:border-teal-200 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-amber-100 flex items-center justify-center">
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                </div>
                Pending Uploads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">
                Appointments marked as "Finished" require medical records to be uploaded to complete the process.
              </p>
            </CardContent>
          </Card>

          <Card className="border-gray-200 hover:border-teal-200 transition-colors">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                Completed Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-500">
                Appointments marked as "Done" have medical records uploaded and are available for patient viewing.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  )
}
