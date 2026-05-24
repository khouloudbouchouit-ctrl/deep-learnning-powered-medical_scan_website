"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { format, addDays, parseISO, isAfter, isBefore, startOfDay, endOfDay } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { createAppointment, getAvailableTimeSlots } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

interface CreateAppointmentFormProps {
  onSuccess: () => void
}

export default function CreateAppointmentForm({ onSuccess }: CreateAppointmentFormProps) {
  const [date, setDate] = useState<Date | undefined>(undefined)
  const [type, setType] = useState<string>("")
  const [time, setTime] = useState<string>("")
  const [availableTimes, setAvailableTimes] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  const appointmentTypes = [
    { value: "bone", label: "X-Ray" },
    { value: "pneumonia", label: "Pneumonia" },
    { value: "blood-test", label: "Blood Test" },
    { value: "urinalysis", label: "Urinalysis" },
    { value: "glucose", label: "Blood Glucose" },
    { value: "cholesterol", label: "Cholesterol Panel" },
    { value: "thyroid", label: "Thyroid Panel" },
    { value: "complete-blood-count", label: "Complete Blood Count" },
    { value: "liver-function", label: "Liver Function Test" },
    { value: "kidney-function", label: "Kidney Function Test" },
  ]

  useEffect(() => {
    if (date && type) {
      fetchAvailableTimes()
    }
  }, [date, type])

  const fetchAvailableTimes = async () => {
    if (!date || !type) return

    setIsLoading(true)
    try {
      const startDate = startOfDay(date).toISOString()
      const endDate = endOfDay(date).toISOString()

      const slots = await getAvailableTimeSlots({
        start_date: startDate,
        end_date: endDate,
        type,
      })

      // Generate time slots from 9 AM to 5 PM at 30-minute intervals
      const timeSlots: string[] = []
      const baseDate = new Date(date)
      baseDate.setHours(9, 0, 0, 0)

      for (let i = 0; i < 16; i++) {
        const slotTime = new Date(baseDate)
        slotTime.setMinutes(baseDate.getMinutes() + i * 30)

        // Only include times that are in the future
        if (isAfter(slotTime, new Date())) {
          // Check if this time slot is available (not in the occupied slots)
          const timeString = slotTime.toISOString()
          const isAvailable = !slots.some((slot) => new Date(slot.appointment_date).getTime() === slotTime.getTime())

          if (isAvailable) {
            timeSlots.push(format(slotTime, "HH:mm"))
          }
        }
      }

      setAvailableTimes(timeSlots)
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error fetching available times",
        description: error instanceof Error ? error.message : "An unknown error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!date || !time || !type) {
      toast({
        variant: "destructive",
        title: "Missing information",
        description: "Please select a date, time, and appointment type.",
      })
      return
    }

    setIsSubmitting(true)
    try {
      // Combine date and time
      const appointmentDate = new Date(date)
      const [hours, minutes] = time.split(":").map(Number)
      appointmentDate.setHours(hours, minutes, 0, 0)

      await createAppointment({
        type,
        appointment_date: appointmentDate.toISOString(),
      })

      toast({
        title: "Appointment scheduled",
        description: `Your appointment has been scheduled for ${format(appointmentDate, "MMMM d, yyyy 'at' h:mm a")}`,
      })

      onSuccess()
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error scheduling appointment",
        description: error instanceof Error ? error.message : "An unknown error occurred",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label htmlFor="type" className="block text-sm font-medium">
            Appointment Type
          </label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger id="type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              {appointmentTypes.map((type) => (
                <SelectItem key={type.value} value={type.value}>
                  {type.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <label htmlFor="date" className="block text-sm font-medium">
            Date
          </label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                id="date"
                variant="outline"
                className={cn("w-full justify-start text-left font-normal", !date && "text-muted-foreground")}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : "Select date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                disabled={(date) => isBefore(date, startOfDay(new Date())) || isAfter(date, addDays(new Date(), 30))}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>

        <div className="space-y-2">
          <label htmlFor="time" className="block text-sm font-medium">
            Time
          </label>
          <Select
            value={time}
            onValueChange={setTime}
            disabled={!date || !type || isLoading || availableTimes.length === 0}
          >
            <SelectTrigger id="time">
              <SelectValue
                placeholder={
                  isLoading
                    ? "Loading available times..."
                    : availableTimes.length === 0 && date && type
                      ? "No available times"
                      : "Select time"
                }
              />
            </SelectTrigger>
            <SelectContent>
              {availableTimes.map((timeSlot) => (
                <SelectItem key={timeSlot} value={timeSlot}>
                  {format(parseISO(`2000-01-01T${timeSlot}`), "h:mm a")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={!date || !time || !type || isSubmitting}>
          {isSubmitting ? (
            <>
              <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
              Scheduling...
            </>
          ) : (
            "Schedule Appointment"
          )}
        </Button>
      </div>
    </form>
  )
}
