"use client";

import { useState, useEffect } from "react";
import { PatientLayout } from "@/components/patient-layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import {
  Plus,
  CalendarIcon,
  Clock,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  ArrowRight,
  LayoutDashboard,
  Beaker,
  FileText,
  ArrowLeft,
  Search,
  Droplets,
  Syringe,
  Stethoscope,
  Biohazard,
  HeartPulse,
  Thermometer,
  Activity,
} from "lucide-react";
import {
  format,
  addDays,
  parseISO,
  isToday,
  isTomorrow,
  isThisWeek,
  isAfter,
} from "date-fns";
import { AppointmentCard } from "@/components/appointments/appointment-card";
import { TimeSlotPicker } from "@/components/appointments/time-slot-picker";
import {
  type Appointment,
  type AvailableTimeSlot,
  getPatientAppointments,
  getAvailableTimeSlots,
  createAppointment,
} from "@/utils/api";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const TEST_TYPES = [
  {
    value: "lung_disease",
    label: "lung_disease Test",
    icon: <Biohazard className="h-4 w-4" />,
  },

  {
    value: "blood-test",
    label: "Blood Test",
    icon: <Droplets className="h-4 w-4" />,
  },
  {
    value: "urinalysis",
    label: "Urinalysis",
    icon: <Beaker className="h-4 w-4" />,
  },
  {
    value: "glucose",
    label: "Blood Glucose",
    icon: <Thermometer className="h-4 w-4" />,
  },
  {
    value: "complete-blood-count",
    label: "Complete Blood Count",
    icon: <Activity className="h-4 w-4" />,
  },
  {
    value: "injection",
    label: "Vaccination/Injection",
    icon: <Syringe className="h-4 w-4" />,
  },
  {
    value: "cardiac",
    label: "Cardiac Screening",
    icon: <HeartPulse className="h-4 w-4" />,
  },
];

export default function AppointmentsPage() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  // Appointment data
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  // Booking form state
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date()
  );
  const [selectedType, setSelectedType] = useState<string>("");
  const [availableSlots, setAvailableSlots] = useState<AvailableTimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<
    AvailableTimeSlot | undefined
  >();
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, []);

  useEffect(() => {
    if (selectedDate && selectedType) {
      loadAvailableTimeSlots();
    }
  }, [selectedDate, selectedType]);

  const loadAppointments = async () => {
    setIsLoading(true);
    try {
      const data = await getPatientAppointments();
      setAppointments(data);
    } catch (error) {
      console.error("Error loading appointments:", error); // Add logging
      showErrorToast({
        title: "Failed to load appointments",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadAvailableTimeSlots = async () => {
    if (!selectedDate || !selectedType) return;

    setIsLoadingSlots(true);
    setSelectedSlot(undefined);

    try {
      const startDate = format(selectedDate, "yyyy-MM-dd");
      const endDate = format(addDays(selectedDate, 1), "yyyy-MM-dd");

      const data = await getAvailableTimeSlots({
        start_date: startDate,
        end_date: endDate,
        type: selectedType,
      });

      setAvailableSlots(data);
    } catch (error) {
      console.error("Error loading time slots:", error); // Add logging
      showErrorToast({
        title: "Failed to load available time slots",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedSlot || !selectedType) {
      showErrorToast({
        title: "Missing information",
        description: "Please select a test type and time slot",
      });
      return;
    }

    setIsBooking(true);

    try {
      const appointmentData = {
        type: selectedType,
        appointment_date: selectedSlot.appointment_date,
      };

      const data = await createAppointment(appointmentData);

      showSuccessToast({
        title: "Appointment booked",
        description: "Your appointment has been booked successfully",
      });

      // Reset form and reload appointments
      setSelectedDate(new Date());
      setSelectedType("");
      setSelectedSlot(undefined);
      setShowBookingForm(false);
      setBookingStep(1);
      loadAppointments();
      setActiveTab("upcoming");
    } catch (error) {
      showErrorToast({
        title: "Failed to book appointment",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsBooking(false);
    }
  };

  const handleAppointmentUpdate = (id: string, action: string) => {
    if (action === "delete") {
      setAppointments(appointments.filter((a) => a.id !== id));
    } else {
      loadAppointments();
    }
  };

  // Update the getFilteredAppointments function to use the correct state codes
  const getFilteredAppointments = () => {
    let filtered = appointments;

    // Filter by tab
    switch (activeTab) {
      case "upcoming":
        filtered = filtered.filter((a) => a.state === "P" || a.state === "A");
        break;
      case "past":
        filtered = filtered.filter(
          (a) => a.state === "F" || a.state === "M" || a.state === "D"
        );
        break;
      case "cancelled":
        filtered = filtered.filter((a) => a.state === "C" || a.state === "R");
        break;
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.type.toLowerCase().includes(query) ||
          getTestTypeLabel(a.type).toLowerCase().includes(query) ||
          format(parseISO(a.appointment_date), "MMMM d, yyyy")
            .toLowerCase()
            .includes(query)
      );
    }

    return filtered;
  };

  // Group appointments by date category
  const groupAppointmentsByDate = () => {
    const today: Appointment[] = [];
    const tomorrow: Appointment[] = [];
    const thisWeek: Appointment[] = [];
    const upcoming: Appointment[] = [];

    const filtered = getFilteredAppointments();

    filtered.forEach((appointment) => {
      const date = parseISO(appointment.appointment_date);

      if (isToday(date)) {
        today.push(appointment);
      } else if (isTomorrow(date)) {
        tomorrow.push(appointment);
      } else if (isThisWeek(date) && isAfter(date, new Date())) {
        thisWeek.push(appointment);
      } else {
        upcoming.push(appointment);
      }
    });

    return { today, tomorrow, thisWeek, upcoming };
  };

  // Count appointments by status
  const upcomingCount = appointments.filter(
    (a) => a.state === "P" || a.state === "A"
  ).length;
  const pastCount = appointments.filter(
    (a) => a.state === "F" || a.state === "M" || a.state === "D"
  ).length;
  const cancelledCount = appointments.filter(
    (a) => a.state === "C" || a.state === "R"
  ).length;

  const getTestTypeLabel = (value: string) => {
    return TEST_TYPES.find((type) => type.value === value)?.label || value;
  };

  const getTestTypeIcon = (value: string) => {
    return (
      TEST_TYPES.find((type) => type.value === value)?.icon || (
        <FileText className="h-4 w-4" />
      )
    );
  };

  const startBooking = () => {
    setShowBookingForm(true);
    setBookingStep(1);
    setSelectedDate(new Date());
    setSelectedType("");
    setSelectedSlot(undefined);
  };

  const cancelBooking = () => {
    setShowBookingForm(false);
    setBookingStep(1);
    setSelectedDate(new Date());
    setSelectedType("");
    setSelectedSlot(undefined);
  };

  const nextStep = () => {
    if (bookingStep === 1 && !selectedType) {
      showErrorToast({
        title: "Test type required",
        description: "Please select a test type to continue",
      });
      return;
    }

    if (bookingStep === 2 && !selectedDate) {
      showErrorToast({
        title: "Date required",
        description: "Please select a date to continue",
      });
      return;
    }

    setBookingStep(bookingStep + 1);
  };

  const prevStep = () => {
    setBookingStep(bookingStep - 1);
  };

  const renderBookingStep = () => {
    switch (bookingStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Select Test Type</h2>
              <p className="text-gray-500">
                Choose the type of laboratory test you need
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {TEST_TYPES.map((type) => (
                <div
                  key={type.value}
                  className={cn(
                    "flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all",
                    selectedType === type.value
                      ? "border-teal-500 bg-teal-50 shadow-sm"
                      : "border-gray-200 hover:border-teal-200 hover:bg-gray-50"
                  )}
                  onClick={() => setSelectedType(type.value)}
                >
                  <div
                    className={cn(
                      "p-2 rounded-full",
                      selectedType === type.value
                        ? "bg-teal-100"
                        : "bg-gray-100"
                    )}
                  >
                    {type.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{type.label}</h3>
                  </div>
                  {selectedType === type.value && (
                    <CheckCircle2 className="h-5 w-5 text-teal-500" />
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Select Date</h2>
              <p className="text-gray-500">
                Choose your preferred appointment date
              </p>
            </div>

            <div className="flex justify-center">
              <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => {
                    // Disable past dates and weekends
                    const now = new Date();
                    now.setHours(0, 0, 0, 0);
                    const day = date.getDay();
                    return date < now || day === 0 || day === 6;
                  }}
                  className="rounded-md"
                />
              </div>
            </div>

            {selectedDate && (
              <div className="flex justify-center mt-4">
                <Badge
                  variant="outline"
                  className="px-3 py-1 text-sm bg-teal-50 border-teal-200"
                >
                  <CalendarIcon className="h-3.5 w-3.5 mr-1" />
                  {format(selectedDate, "EEEE, MMMM d, yyyy")}
                </Badge>
              </div>
            )}
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Select Time Slot</h2>
              <p className="text-gray-500">
                Choose an available time for your appointment
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="w-full max-w-md border border-gray-200 rounded-lg p-6 bg-white shadow-sm">
                {selectedDate && selectedType ? (
                  isLoadingSlots ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                      <Loader2 className="h-8 w-8 animate-spin mb-2 text-teal-500" />
                      <p>Loading available time slots...</p>
                    </div>
                  ) : (
                    <TimeSlotPicker
                      date={selectedDate || new Date()}
                      availableSlots={availableSlots}
                      onSelectTimeSlot={setSelectedSlot}
                      selectedSlot={selectedSlot}
                    />
                  )
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium mb-1">No available time slots</p>
                    <p className="text-sm">
                      Please select a different date or test type
                    </p>
                  </div>
                )}
              </div>

              {selectedSlot && (
                <div className="flex justify-center mt-4">
                  <Badge
                    variant="outline"
                    className="px-3 py-1 text-sm bg-teal-50 border-teal-200"
                  >
                    <Clock className="h-3.5 w-3.5 mr-1" />
                    {format(new Date(selectedSlot.appointment_date), "h:mm a")}
                  </Badge>
                </div>
              )}
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Confirm Appointment</h2>
              <p className="text-gray-500">
                Review your appointment details before confirming
              </p>
            </div>

            <div className="max-w-md mx-auto bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="bg-teal-500 text-white p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/20 rounded-full">
                    {getTestTypeIcon(selectedType)}
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-teal-100">
                      Test Type
                    </h3>
                    <p className="font-semibold">
                      {getTestTypeLabel(selectedType)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-50 rounded-full">
                    <CalendarIcon className="h-4 w-4 text-teal-500" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-gray-500">Date</h3>
                    <p className="font-semibold">
                      {selectedDate
                        ? format(selectedDate, "EEEE, MMMM d, yyyy")
                        : ""}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-teal-50 rounded-full">
                    <Clock className="h-4 w-4 text-teal-500" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-gray-500">Time</h3>
                    <p className="font-semibold">
                      {selectedSlot
                        ? format(
                            new Date(selectedSlot.appointment_date),
                            "h:mm a"
                          )
                        : ""}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center text-sm text-gray-500 mt-6">
              <p>
                You can reschedule or cancel this appointment up to 24 hours
                before the scheduled time.
              </p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderAppointmentGroups = () => {
    const { today, tomorrow, thisWeek, upcoming } = groupAppointmentsByDate();
    const filtered = getFilteredAppointments();

    if (filtered.length === 0) {
      return (
        <div className="text-center py-16">
          <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
            {activeTab === "upcoming" ? (
              <CalendarIcon className="h-10 w-10 text-gray-400" />
            ) : activeTab === "past" ? (
              <CheckCircle2 className="h-10 w-10 text-gray-400" />
            ) : (
              <AlertCircle className="h-10 w-10 text-gray-400" />
            )}
          </div>
          <h3 className="text-xl font-medium mb-2">
            {activeTab === "upcoming"
              ? "No upcoming appointments"
              : activeTab === "past"
              ? "No past appointments"
              : "No cancelled appointments"}
          </h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            {activeTab === "upcoming"
              ? "You don't have any upcoming appointments scheduled."
              : activeTab === "past"
              ? "You don't have any past appointments."
              : "You don't have any cancelled appointments."}
          </p>
          {activeTab === "upcoming" && (
            <Button
              onClick={startBooking}
              className="bg-teal-600 hover:bg-teal-700 text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Book an Appointment
            </Button>
          )}
        </div>
      );
    }

    if (activeTab !== "upcoming") {
      return (
        <div className="space-y-4">
          {filtered.map((appointment) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              onUpdate={handleAppointmentUpdate}
            />
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-8">
        {today.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <div className="bg-teal-100 p-1.5 rounded-full mr-2">
                <CalendarIcon className="h-4 w-4 text-teal-600" />
              </div>
              Today
            </h3>
            <div className="space-y-4">
              {today.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onUpdate={handleAppointmentUpdate}
                />
              ))}
            </div>
          </div>
        )}

        {tomorrow.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <div className="bg-indigo-100 p-1.5 rounded-full mr-2">
                <CalendarIcon className="h-4 w-4 text-indigo-600" />
              </div>
              Tomorrow
            </h3>
            <div className="space-y-4">
              {tomorrow.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onUpdate={handleAppointmentUpdate}
                />
              ))}
            </div>
          </div>
        )}

        {thisWeek.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <div className="bg-violet-100 p-1.5 rounded-full mr-2">
                <CalendarIcon className="h-4 w-4 text-violet-600" />
              </div>
              This Week
            </h3>
            <div className="space-y-4">
              {thisWeek.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onUpdate={handleAppointmentUpdate}
                />
              ))}
            </div>
          </div>
        )}

        {upcoming.length > 0 && (
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center">
              <div className="bg-gray-100 p-1.5 rounded-full mr-2">
                <CalendarIcon className="h-4 w-4 text-gray-600" />
              </div>
              Upcoming
            </h3>
            <div className="space-y-4">
              {upcoming.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  onUpdate={handleAppointmentUpdate}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <PatientLayout>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <LayoutDashboard className="h-5 w-5 text-teal-600" />
              <h1 className="text-xl font-bold">My Appointments</h1>
            </div>

            {!showBookingForm && (
              <Button
                onClick={startBooking}
                className="bg-teal-600 hover:bg-teal-700 text-white"
                size="sm"
              >
                <Plus className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Book Appointment</span>
                <span className="sm:hidden">Book</span>
              </Button>
            )}
          </div>
        </header>

        {showBookingForm ? (
          <div className="container mx-auto px-4 py-6">
            <Card className="border-0 shadow-lg overflow-hidden">
              <CardHeader className="bg-white border-b border-gray-100 p-4 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={cancelBooking}
                  >
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                  <CardTitle>Book Appointment</CardTitle>
                </div>

                <div className="flex items-center gap-1 text-sm text-gray-500">
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                      bookingStep >= 1
                        ? "bg-teal-600 text-white"
                        : "bg-gray-200"
                    )}
                  >
                    1
                  </div>
                  <div
                    className={cn(
                      "w-8 h-1 rounded",
                      bookingStep >= 2 ? "bg-teal-600" : "bg-gray-200"
                    )}
                  />
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                      bookingStep >= 2
                        ? "bg-teal-600 text-white"
                        : "bg-gray-200"
                    )}
                  >
                    2
                  </div>
                  <div
                    className={cn(
                      "w-8 h-1 rounded",
                      bookingStep >= 3 ? "bg-teal-600" : "bg-gray-200"
                    )}
                  />
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                      bookingStep >= 3
                        ? "bg-teal-600 text-white"
                        : "bg-gray-200"
                    )}
                  >
                    3
                  </div>
                  <div
                    className={cn(
                      "w-8 h-1 rounded",
                      bookingStep >= 4 ? "bg-teal-600" : "bg-gray-200"
                    )}
                  />
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium",
                      bookingStep >= 4
                        ? "bg-teal-600 text-white"
                        : "bg-gray-200"
                    )}
                  >
                    4
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-6 md:p-8">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={bookingStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    {renderBookingStep()}
                  </motion.div>
                </AnimatePresence>
              </CardContent>

              <CardFooter className="p-4 flex justify-between border-t border-gray-100 bg-gray-50">
                <Button
                  variant="outline"
                  onClick={bookingStep === 1 ? cancelBooking : prevStep}
                  disabled={isBooking}
                >
                  {bookingStep === 1 ? (
                    <>Cancel</>
                  ) : (
                    <>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back
                    </>
                  )}
                </Button>

                <Button
                  className="bg-teal-600 hover:bg-teal-700 text-white"
                  onClick={bookingStep === 4 ? handleBookAppointment : nextStep}
                  disabled={isBooking || (bookingStep === 3 && !selectedSlot)}
                >
                  {isBooking ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : bookingStep === 4 ? (
                    <>Confirm Appointment</>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        ) : (
          <div className="container mx-auto px-4 py-6">
            {/* Stats cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card className="border-0 shadow-sm hover:shadow transition-shadow bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-teal-100 rounded-full p-3">
                      <CalendarDays className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Upcoming
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {upcomingCount}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow transition-shadow bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-green-100 rounded-full p-3">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Completed
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {pastCount}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm hover:shadow transition-shadow bg-white">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="bg-gray-100 rounded-full p-3">
                      <AlertCircle className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        Cancelled
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {cancelledCount}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs and search */}
            <div className="bg-white rounded-lg shadow-sm border-0 overflow-hidden mb-6">
              <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row justify-between gap-4">
                <Tabs
                  value={activeTab}
                  onValueChange={setActiveTab}
                  className="w-full sm:w-auto"
                >
                  <TabsList className="bg-gray-100 p-1">
                    <TabsTrigger
                      value="upcoming"
                      className="data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                    >
                      Upcoming
                    </TabsTrigger>
                    <TabsTrigger
                      value="past"
                      className="data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                    >
                      Past
                    </TabsTrigger>
                    <TabsTrigger
                      value="cancelled"
                      className="data-[state=active]:bg-teal-600 data-[state=active]:text-white"
                    >
                      Cancelled
                    </TabsTrigger>
                  </TabsList>
                </Tabs>

                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search appointments..."
                    className="pl-9 border-gray-200"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </div>

              <div className="p-6">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                    <Loader2 className="h-12 w-12 animate-spin mb-4 text-teal-500" />
                    <p className="text-lg">Loading your appointments...</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px] pr-4">
                    {renderAppointmentGroups()}
                  </ScrollArea>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
