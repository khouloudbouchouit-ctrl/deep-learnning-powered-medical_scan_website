"use client"

import { useState } from "react"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import { Calendar, FileText, Download, Brain, Clock, FileImage } from "lucide-react"
import { getMedicalRecordImageUrl, type MedicalRecord } from "@/utils/api"
import { getAuthHeader } from "@/utils/auth"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

interface MedicalRecordCardProps {
  record: MedicalRecord
  onAIScan?: (recordId: string) => void
  showAiScanButton?: boolean
}

export function MedicalRecordCard({ record, onAIScan, showAiScanButton = false }: MedicalRecordCardProps) {
  const [isDownloading, setIsDownloading] = useState(false)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const handleDownload = async () => {
    setIsDownloading(true)
    try {
      const response = await fetch(getMedicalRecordImageUrl(record.id), {
        headers: {
          ...getAuthHeader(),
        },
      })

      if (!response.ok) {
        throw new Error("Failed to download image")
      }

      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `medical-record-${record.id}.jpg`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      showSuccessToast({
        title: "Download successful",
        description: "Medical record image has been downloaded",
      })
    } catch (error) {
      showErrorToast({
        title: "Download failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsDownloading(false)
    }
  }

  // Determine badge color based on record type
  const getBadgeColor = (type: string) => {
    const typeLC = type.toLowerCase()
    if (typeLC.includes("lab")) return "bg-emerald-500 hover:bg-emerald-600"
    if (typeLC.includes("imaging") || typeLC.includes("x-ray") || typeLC.includes("scan"))
      return "bg-purple-500 hover:bg-purple-600"
    if (typeLC.includes("prescription")) return "bg-amber-500 hover:bg-amber-600"
    return "bg-sky-500 hover:bg-sky-600"
  }

  return (
    <Card
      className="overflow-hidden border-l-4"
      style={{
        borderLeftColor: getBadgeColor(record.type).includes("emerald")
          ? "#10b981"
          : getBadgeColor(record.type).includes("purple")
            ? "#a855f7"
            : getBadgeColor(record.type).includes("amber")
              ? "#f59e0b"
              : "#0ea5e9",
      }}
    >
      <CardContent className="p-0">
        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
            <div className="flex-shrink-0 hidden sm:flex items-center justify-center w-12 h-12 rounded-lg bg-muted">
              {record.type.toLowerCase().includes("lab") ? (
                <FileText className="h-6 w-6 text-emerald-500" />
              ) : record.type.toLowerCase().includes("imaging") ? (
                <FileImage className="h-6 w-6 text-purple-500" />
              ) : (
                <FileText className="h-6 w-6 text-sky-500" />
              )}
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex justify-between items-center gap-2">
                <h3 className="text-lg font-medium">{record.type}</h3>
                <Badge className={getBadgeColor(record.type)}>
                  {record.type.toLowerCase().includes("lab")
                    ? "Lab Result"
                    : record.type.toLowerCase().includes("imaging")
                      ? "Imaging"
                      : record.type.toLowerCase().includes("prescription")
                        ? "Prescription"
                        : "Medical Record"}
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground">{record.description}</p>

              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(record.creation_date)}</span>
                </div>

      
              </div>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-start gap-2 p-3 bg-muted/10 border-t">
        <TooltipProvider>
        {showAiScanButton && onAIScan && (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  size="sm"
                  className="h-8 bg-gradient-to-r from-violet-500 to-indigo-500 hover:from-violet-600 hover:to-indigo-600"
                  onClick={() => onAIScan(record.id)}
                >                  AI Analysis
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Analyze this record with AI</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )}
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="h-8" onClick={handleDownload} disabled={isDownloading}>
                <Download className="h-3.5 w-3.5 mr-1" />
                {isDownloading ? "Downloading..." : "Download"}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Download medical record image</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

      
      </CardFooter>
    </Card>
  )
}
