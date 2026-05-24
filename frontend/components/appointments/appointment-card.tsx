"use client"

import { useState } from "react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { showSuccessToast, showErrorToast } from '@/lib/toast';
import { Calendar, Clock, User, Mail, Check, X, Trash2, Ban, FileText, AlertTriangle, Upload } from "lucide-react"
import {
  type Appointment,
  deleteAppointment,
  cancelAppointment,
  acceptAppointment,
  rejectAppointment,
  finishAppointment,
  markAppointmentAsMissed,
} from "@/utils/api"
import { UploadMedicalRecord } from "@/components/upload-medical-record"

interface AppointmentCardProps {
  appointment: Appointment
  isAdmin?: boolean
  onUpdate?: (id: string, action: string) => void
}

export function AppointmentCard({ appointment, isAdmin = false, onUpdate }: AppointmentCardProps) {
  
  const [isLoading, setIsLoading] = useState(false)
  const [showUploadForm, setShowUploadForm] = useState(false)

  const handleDelete = async () => {
    setIsLoading(true)
    try {
      await deleteAppointment(appointment.id)
      showSuccessToast({
        title: "Appointment deleted",
        description: "The appointment has been deleted successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "delete")
    } catch (error) {
      showErrorToast({
        title: "Failed to delete appointment",
        description: error instanceof Error ? error.message : "An unexpected error occurred",      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = async () => {
    setIsLoading(true)
    try {
      await cancelAppointment(appointment.id)
      showSuccessToast({
        title: "Appointment cancelled",
        description: "The appointment has been cancelled successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "cancel")
    } catch (error) {
      showErrorToast({
        title: "Failed to cancel appointment",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAccept = async () => {
    setIsLoading(true)
    try {
      await acceptAppointment(appointment.id)
      showSuccessToast({
        title: "Appointment accepted",
        description: "The appointment has been accepted successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "accept")
    } catch (error) {
      showErrorToast({
        title: "Failed to accept appointment",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleReject = async () => {
    setIsLoading(true)
    try {
      await rejectAppointment(appointment.id)
      showSuccessToast({
        title: "Appointment rejected",
        description: "The appointment has been rejected successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "reject")
    } catch (error) {
      showErrorToast({
        title: "Failed to reject appointment",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFinish = async () => {
    setIsLoading(true)
    try {
      await finishAppointment(appointment.id)
      showSuccessToast({
        title: "Appointment marked as finished",
        description: "The appointment has been marked as finished successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "finish")
    } catch (error) {
      showErrorToast({
        title: "Failed to mark appointment as finished",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleMissed = async () => {
    setIsLoading(true)
    try {
      await markAppointmentAsMissed(appointment.id)
      showSuccessToast({
        title: "Appointment marked as missed",
        description: "The appointment has been marked as missed successfully",
      })
      if (onUpdate) onUpdate(appointment.id, "miss")
    } catch (error) {
      showErrorToast({
        title: "Failed to mark appointment as missed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUploadSuccess = () => {
    setShowUploadForm(false)
    if (onUpdate) onUpdate(appointment.id, "upload")
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      weekday: "short",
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

  // Update the getStatusBadge function to handle single letter states
  const getStatusBadge = () => {
    switch (appointment.state) {
      case "P":
        return (
          <Badge variant="outline" className="text-yellow-400 border-yellow-400">
            Pending
          </Badge>
        )
      case "A":
        return <Badge className="bg-teal-500">Accepted</Badge>
      case "C":
        return (
          <Badge variant="outline" className="text-red-400 border-red-400">
            Cancelled
          </Badge>
        )
      case "R":
        return <Badge variant="destructive">Rejected</Badge>
      case "F":
        return <Badge className="bg-blue-500">Finished</Badge>
      case "M":
        return (
          <Badge variant="outline" className="text-gray-500 border-gray-500">
            Missed
          </Badge>
        )
      case "D":
        return <Badge className="bg-purple-500">Done</Badge>
      default:
        return <Badge variant="outline">{appointment.state}</Badge>
    }
  }

  return (
    <Card className="mb-4">
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold">{appointment.type}</h3>
              {appointment.is_walk_in && (
                <Badge variant="outline" className="bg-purple-100 text-purple-800 border-purple-300">
                  Walk-in
                </Badge>
              )}
              {getStatusBadge()}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatDate(appointment.appointment_date)}</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{formatTime(appointment.appointment_date)}</span>
              </div>
            </div>

            {isAdmin && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.user?.name || "Unknown"}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.email}</span>
                </div>
              </div>
            )}

            {appointment.attendance_date && (
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Attended: {formatDate(appointment.attendance_date)} at {formatTime(appointment.attendance_date)}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>

      {showUploadForm && isAdmin && (
        <CardContent>
          <UploadMedicalRecord appointmentId={appointment.id} onSuccess={handleUploadSuccess} />
        </CardContent>
      )}

      <CardFooter className="flex flex-wrap gap-2">
        {/* Patient actions */}
        {!isAdmin && (
          <>
            {appointment.state === "P" && (
              <Button variant="destructive" size="sm" onClick={handleDelete} disabled={isLoading}>
                <Trash2 className="h-4 w-4 mr-1" /> Delete
              </Button>
            )}

            {appointment.state === "A" && (
              <Button
                variant="outline"
                size="sm"
                className="text-red-500 border-red-500 hover:bg-red-50"
                onClick={handleCancel}
                disabled={isLoading}
              >
                <Ban className="h-4 w-4 mr-1" /> Cancel
              </Button>
            )}

            {(appointment.state === "F" || appointment.state === "D") && (
              <Button variant="outline" size="sm" className="text-blue-500 border-blue-500" asChild>
                <a href={`/patient/medical-folder`}>
                  <FileText className="h-4 w-4 mr-1" /> View Medical Folder
                </a>
              </Button>
            )}
          </>
        )}

        {/* Admin actions */}
        {isAdmin && (
          <>
            {appointment.state === "P" && (
              <>
                <Button
                  className="bg-green-500 hover:bg-green-600"
                  size="sm"
                  onClick={handleAccept}
                  disabled={isLoading}
                >
                  <Check className="h-4 w-4 mr-1" /> Accept
                </Button>
                <Button variant="destructive" size="sm" onClick={handleReject} disabled={isLoading}>
                  <X className="h-4 w-4 mr-1" /> Reject
                </Button>
              </>
            )}

            {appointment.state === "A" && (
              <>
                <Button className="bg-teal-500 hover:bg-teal-600" size="sm" onClick={handleFinish} disabled={isLoading}>
                  <Check className="h-4 w-4 mr-1" /> Mark as Finished
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-gray-500 border-gray-500"
                  onClick={handleMissed}
                  disabled={isLoading}
                >
                  <AlertTriangle className="h-4 w-4 mr-1" /> Mark as Missed
                </Button>
              </>
            )}

            {appointment.state === "F" && (
              <Button
                variant="outline"
                size="sm"
                className="text-blue-500 border-blue-500"
                onClick={() => setShowUploadForm(!showUploadForm)}
              >
                <Upload className="h-4 w-4 mr-1" />
                {showUploadForm ? "Cancel Upload" : "Upload Medical Record"}
              </Button>
            )}

            {appointment.state === "D" && (
              <Button variant="outline" size="sm" className="text-blue-500 border-blue-500" asChild>
                <a href="/lab/medical-folder">
                  <FileText className="h-4 w-4 mr-1" /> View Medical Folder
                </a>
              </Button>
            )}
          </>
        )}
      </CardFooter>
    </Card>
  )
}

