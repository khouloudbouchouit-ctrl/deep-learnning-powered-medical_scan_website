"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Clock } from "lucide-react"
import type { AvailableTimeSlot } from "@/utils/api"

interface TimeSlotPickerProps {
  date: Date
  availableSlots: AvailableTimeSlot[]
  onSelectTimeSlot: (slot: AvailableTimeSlot) => void
  selectedSlot?: AvailableTimeSlot
}

export function TimeSlotPicker({ date, availableSlots, onSelectTimeSlot, selectedSlot }: TimeSlotPickerProps) {
  const [timeSlots, setTimeSlots] = useState<{ time: string; slot: AvailableTimeSlot | null; isAvailable: boolean }[]>(
    [],
  )

  // Update the useEffect to correctly handle available time slots
  useEffect(() => {
    // Generate all possible time slots for the day (9 AM to 5 PM, every 30 minutes)
    const allTimeSlots = []
    const startHour = 9
    const endHour = 17

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, "0")}:${minute.toString().padStart(2, "0")}`
        allTimeSlots.push(time)
      }
    }

    // Map taken slots to time strings
    const takenTimeMap = new Map<string, AvailableTimeSlot>()
    availableSlots.forEach((slot) => {
      const slotDate = new Date(slot.appointment_date)
      const timeString = `${slotDate.getHours().toString().padStart(2, "0")}:${slotDate.getMinutes().toString().padStart(2, "0")}`
      takenTimeMap.set(timeString, slot)
    })

    // Create the final time slots array with availability information
    const formattedTimeSlots = allTimeSlots.map((time) => {
      const slot = takenTimeMap.get(time)
      return {
        time,
        slot: slot || null,
        isAvailable: !slot, // If there's no slot in the map, it means the time is available
      }
    })

    setTimeSlots(formattedTimeSlots)
  }, [date, availableSlots])

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":")
    const hour = Number.parseInt(hours, 10)
    const ampm = hour >= 12 ? "PM" : "AM"
    const hour12 = hour % 12 || 12
    return `${hour12}:${minutes} ${ampm}`
  }

  const isSelectedSlot = (slot: AvailableTimeSlot | null) => {
    if (!slot || !selectedSlot) return false
    return slot.appointment_date === selectedSlot.appointment_date
  }

  return (
    <Card className="p-4">
      <h3 className="text-lg font-medium mb-4">Available Time Slots</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {timeSlots.map(({ time, slot, isAvailable }) => (
          <Button
            key={time}
            variant={isSelectedSlot(slot) ? "default" : "outline"}
            className={`flex items-center justify-center ${!isAvailable && !isSelectedSlot(slot) ? "opacity-50 cursor-not-allowed" : ""}`}
            onClick={() =>
              isAvailable &&
              onSelectTimeSlot({
                state: "available",
                creation_date: new Date().toISOString(),
                appointment_date: new Date(
                  date.setHours(Number.parseInt(time.split(":")[0]), Number.parseInt(time.split(":")[1])),
                ).toISOString(),
              })
            }
            disabled={!isAvailable && !isSelectedSlot(slot)}
          >
            <Clock className="h-4 w-4 mr-1" />
            {formatTime(time)}
          </Button>
        ))}
      </div>
      {timeSlots.length === 0 && (
        <p className="text-center text-muted-foreground py-4">No time slots available for this date</p>
      )}
    </Card>
  )
}

