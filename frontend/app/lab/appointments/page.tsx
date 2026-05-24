"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarIcon,
  Plus,
  Search,
  RefreshCw,
  Filter,
  Clock,
  CalendarPlus2Icon as CalendarIcon2,
  User,
  FileText,
} from "lucide-react";
import {
  format,
  addDays,
  subDays,
  startOfMonth,
  endOfMonth,
  isToday,
  isTomorrow,
} from "date-fns";
import { AppointmentCard } from "@/components/appointments/appointment-card";
import {
  type Appointment,
  getAdminAppointments,
  createWalkInAppointment,
} from "@/utils/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const TEST_TYPES = [
  { value: "lung_disease", label: "Lung Disease Test" },
  { value: "blood-test", label: "Blood Test" },
  { value: "urinalysis", label: "Urinalysis" },
  { value: "glucose", label: "Blood Glucose" },
  { value: "complete-blood-count", label: "Complete Blood Count" },
  { value: "injection", label: "Vaccination/Injection" },
  { value: "cardiac", label: "Cardiac Screening" },
];

export default function LabAppointmentsPage() {
  const [activeTab, setActiveTab] = useState("pending");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Appointment data
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filteredAppointments, setFilteredAppointments] = useState<
    Appointment[]
  >([]);

  // Date range for filtering
  const [dateRange, setDateRange] = useState<{
    startDate: Date;
    endDate: Date;
  }>({
    startDate: startOfMonth(new Date()),
    endDate: endOfMonth(new Date()),
  });

  // Sort order
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Walk-in appointment dialog
  const [isWalkInDialogOpen, setIsWalkInDialogOpen] = useState(false);
  const [isCreatingWalkIn, setIsCreatingWalkIn] = useState(false);
  const [walkInData, setWalkInData] = useState({
    type: "",
    email: "",
    appointmentDate: new Date(),
    appointmentTime: "09:00",
  });

  useEffect(() => {
    loadAppointments();
  }, [dateRange]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredAppointments(appointments);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredAppointments(
        appointments.filter(
          (a) =>
            (a.user?.name && a.user.name.toLowerCase().includes(query)) ||
            a.email.toLowerCase().includes(query) ||
            a.type.toLowerCase().includes(query)
        )
      );
    }
  }, [searchQuery, appointments]);

  const loadAppointments = async () => {
    setIsLoading(true);
    try {
      const data = await getAdminAppointments({
        start_date: format(dateRange.startDate, "yyyy-MM-dd"),
        end_date: format(dateRange.endDate, "yyyy-MM-dd"),
      });
      setAppointments(data);
      setFilteredAppointments(data);
    } catch (error) {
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

  const refreshAppointments = async () => {
    setIsRefreshing(true);
    try {
      await loadAppointments();
      showSuccessToast({
        title: "Appointments refreshed",
        description: "The appointments list has been updated",
      });
    } catch (error) {
      // Error is already handled in loadAppointments
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleAppointmentUpdate = (id: string, action: string) => {
    loadAppointments();
  };

  const handleWalkInChange = (field: string, value: string | Date) => {
    setWalkInData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCreateWalkIn = async () => {
    if (!walkInData.type || !walkInData.email) {
      showErrorToast({
        title: "Missing information",
        description: "Please provide all required information",
      });
      return;
    }

    setIsCreatingWalkIn(true);

    try {
      // Combine date and time
      const appointmentDate = new Date(walkInData.appointmentDate);
      const [hours, minutes] = walkInData.appointmentTime.split(":");
      appointmentDate.setHours(
        Number.parseInt(hours),
        Number.parseInt(minutes),
        0,
        0
      );

      const data = await createWalkInAppointment({
        type: walkInData.type,
        email: walkInData.email,
        appointment_date: appointmentDate.toISOString(),
      });

      showSuccessToast({
        title: "Walk-in appointment created",
        description: `The walk-in appointment has been created successfully for ${
          data.user?.name || data.email
        }`,
      });

      // Reset form and reload appointments
      setWalkInData({
        type: "",
        email: "",
        appointmentDate: new Date(),
        appointmentTime: "09:00",
      });
      setIsWalkInDialogOpen(false);
      loadAppointments();
    } catch (error) {
      showErrorToast({
        title: "Failed to create walk-in appointment",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsCreatingWalkIn(false);
    }
  };

  // Update the getFilteredAppointmentsByStatus function to use the correct state codes
  const getFilteredAppointmentsByStatus = () => {
    let filtered = [...filteredAppointments];

    // Filter by status
    switch (activeTab) {
      case "pending":
        filtered = filtered.filter((a) => a.state === "P");
        break;
      case "accepted":
        filtered = filtered.filter((a) => a.state === "A");
        break;
      case "finished":
        filtered = filtered.filter((a) => a.state === "F" || a.state === "D");
        break;
      case "cancelled":
        filtered = filtered.filter((a) => a.state === "C" || a.state === "R");
        break;
      case "missed":
        filtered = filtered.filter((a) => a.state === "M");
        break;
      case "all":
      default:
        // No filtering needed
        break;
    }

    // Sort by date
    filtered.sort((a, b) => {
      const dateA = new Date(a.appointment_date).getTime();
      const dateB = new Date(b.appointment_date).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    return filtered;
  };

  const getStatusCounts = () => {
    const counts = {
      pending: appointments.filter((a) => a.state === "P").length,
      accepted: appointments.filter((a) => a.state === "A").length,
      finished: appointments.filter((a) => a.state === "F" || a.state === "D")
        .length,
      cancelled: appointments.filter((a) => a.state === "C" || a.state === "R")
        .length,
      missed: appointments.filter((a) => a.state === "M").length,
      all: appointments.length,
    };
    return counts;
  };

  const getDateRangePresets = () => [
    {
      label: "Today",
      onClick: () => {
        const today = new Date();
        setDateRange({
          startDate: today,
          endDate: today,
        });
      },
    },
    {
      label: "This Week",
      onClick: () => {
        const today = new Date();
        setDateRange({
          startDate: subDays(today, today.getDay()),
          endDate: addDays(subDays(today, today.getDay()), 6),
        });
      },
    },
    {
      label: "Last 7 Days",
      onClick: () => {
        setDateRange({
          startDate: subDays(new Date(), 7),
          endDate: new Date(),
        });
      },
    },
    {
      label: "Next 7 Days",
      onClick: () => {
        setDateRange({
          startDate: new Date(),
          endDate: addDays(new Date(), 7),
        });
      },
    },
    {
      label: "This Month",
      onClick: () => {
        setDateRange({
          startDate: startOfMonth(new Date()),
          endDate: endOfMonth(new Date()),
        });
      },
    },
  ];

  const renderAppointmentsList = () => {
    const filteredList = getFilteredAppointmentsByStatus();

    if (isLoading) {
      return Array(3)
        .fill(0)
        .map((_, i) => (
          <div key={i} className="rounded-lg border p-4 space-y-3">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-6 w-20" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-24" />
            </div>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-8 w-24" />
            </div>
          </div>
        ));
    }

    if (filteredList.length === 0) {
      return (
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-muted">
            <CalendarIcon2 className="h-10 w-10 text-muted-foreground" />
          </div>
          <h3 className="mt-6 text-lg font-semibold">No appointments found</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {searchQuery
              ? "Try adjusting your search or filters to find what you're looking for."
              : `There are no ${
                  activeTab !== "all" ? activeTab : ""
                } appointments in the selected date range.`}
          </p>
          <div className="mt-6 flex gap-2 justify-center">
            <Button variant="outline" onClick={() => setSearchQuery("")}>
              Clear Search
            </Button>
            <Button variant="default" onClick={refreshAppointments}>
              Refresh
            </Button>
          </div>
        </div>
      );
    }

    return filteredList.map((appointment) => (
      <AppointmentCard
        key={appointment.id}
        appointment={appointment}
        isAdmin={true}
        onUpdate={handleAppointmentUpdate}
      />
    ));
  };

  const statusCounts = getStatusCounts();

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">
                Appointements
              </h1>
              <p className="text-blue-700 mt-1">
                Manage patient appointments and schedules
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={refreshAppointments}
                disabled={isRefreshing}
                className="h-9 w-9"
              >
                <RefreshCw
                  className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                />
                <span className="sr-only">Refresh</span>
              </Button>
              <Button
                onClick={() => setIsWalkInDialogOpen(true)}
                className="flex items-center gap-1"
              >
                <Plus className="h-4 w-4" /> Add Walk-in
              </Button>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="md:col-span-2 space-y-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search by name, email, or test type..."
                  className="pl-8"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-1"
                    >
                      <CalendarIcon className="h-4 w-4" />
                      <span className="hidden sm:inline">
                        {format(dateRange.startDate, "MMM d, yyyy")} -{" "}
                        {format(dateRange.endDate, "MMM d, yyyy")}
                      </span>
                      <span className="sm:hidden">Date Range</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <div className="p-3 border-b">
                      <div className="space-y-1">
                        <h4 className="font-medium text-sm">Date Range</h4>
                        <p className="text-xs text-muted-foreground">
                          Select a date range to filter appointments
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {getDateRangePresets().map((preset) => (
                          <Button
                            key={preset.label}
                            variant="outline"
                            size="sm"
                            onClick={preset.onClick}
                            className="text-xs"
                          >
                            {preset.label}
                          </Button>
                        ))}
                      </div>
                    </div>
                    <Calendar
                      mode="range"
                      selected={{
                        from: dateRange.startDate,
                        to: dateRange.endDate,
                      }}
                      onSelect={(range) => {
                        if (range?.from && range?.to) {
                          setDateRange({
                            startDate: range.from,
                            endDate: range.to,
                          });
                        }
                      }}
                      className="rounded-md"
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                      <Filter className="h-4 w-4" />
                      <span className="sr-only">Sort order</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => setSortOrder("newest")}
                      className={sortOrder === "newest" ? "bg-muted" : ""}
                    >
                      Newest first
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setSortOrder("oldest")}
                      className={sortOrder === "oldest" ? "bg-muted" : ""}
                    >
                      Oldest first
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="space-y-6"
            >
              <TabsList className="grid grid-cols-3 md:grid-cols-6">
                <TabsTrigger value="pending" className="relative">
                  Pending
                  {statusCounts.pending > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.pending}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="accepted" className="relative">
                  Accepted
                  {statusCounts.accepted > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.accepted}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="finished" className="relative">
                  Finished
                  {statusCounts.finished > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.finished}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="cancelled" className="relative">
                  Cancelled
                  {statusCounts.cancelled > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.cancelled}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="missed" className="relative">
                  Missed
                  {statusCounts.missed > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.missed}
                    </Badge>
                  )}
                </TabsTrigger>
                <TabsTrigger value="all" className="relative">
                  All
                  {statusCounts.all > 0 && (
                    <Badge
                      variant="secondary"
                      className="ml-1 absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center"
                    >
                      {statusCounts.all}
                    </Badge>
                  )}
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="space-y-6">
                {renderAppointmentsList()}
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Calendar</CardTitle>
                <CardDescription>View appointments by date</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <Calendar
                  mode="range"
                  selected={{
                    from: dateRange.startDate,
                    to: dateRange.endDate,
                  }}
                  onSelect={(range) => {
                    if (range?.from && range?.to) {
                      setDateRange({
                        startDate: range.from,
                        endDate: range.to,
                      });
                    }
                  }}
                  className="rounded-md"
                />
              </CardContent>
              <CardFooter className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const today = new Date();
                    setDateRange({
                      startDate: today,
                      endDate: today,
                    });
                  }}
                >
                  Today
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setDateRange({
                      startDate: startOfMonth(new Date()),
                      endDate: endOfMonth(new Date()),
                    });
                  }}
                >
                  This Month
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common appointment tasks</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    const today = new Date();
                    setDateRange({
                      startDate: today,
                      endDate: today,
                    });
                    setActiveTab("pending");
                  }}
                >
                  <CalendarIcon2 className="mr-2 h-4 w-4" />
                  View Today's Appointments
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    const tomorrow = addDays(new Date(), 1);
                    setDateRange({
                      startDate: tomorrow,
                      endDate: tomorrow,
                    });
                    setActiveTab("pending");
                  }}
                >
                  <Clock className="mr-2 h-4 w-4" />
                  View Tomorrow's Schedule
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => setIsWalkInDialogOpen(true)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Walk-in Appointment
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appointment Stats</CardTitle>
                <CardDescription>Current appointment metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Today's appointments
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {
                      appointments.filter((a) =>
                        isToday(new Date(a.appointment_date))
                      ).length
                    }
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Tomorrow's appointments
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {
                      appointments.filter((a) =>
                        isTomorrow(new Date(a.appointment_date))
                      ).length
                    }
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Pending results
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {appointments.filter((a) => a.state === "A").length}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Missed appointments
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {appointments.filter((a) => a.state === "M").length}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Dialog open={isWalkInDialogOpen} onOpenChange={setIsWalkInDialogOpen}>
        <DialogContent className="sm:max-w-[550px]">
          <DialogHeader>
            <DialogTitle>Add Walk-in Appointment</DialogTitle>
            <DialogDescription>
              Create a walk-in appointment for a patient who is physically
              present at the lab
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 p-2 rounded-full">
                  <FileText className="h-5 w-5" />
                </div>
                <Label htmlFor="test-type" className="text-base font-medium">
                  Test Information
                </Label>
              </div>
              <Select
                value={walkInData.type}
                onValueChange={(value) => handleWalkInChange("type", value)}
              >
                <SelectTrigger id="test-type" className="mt-2">
                  <SelectValue placeholder="Select test type" />
                </SelectTrigger>
                <SelectContent>
                  {TEST_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 p-2 rounded-full">
                  <User className="h-5 w-5" />
                </div>
                <Label htmlFor="email" className="text-base font-medium">
                  Patient Information
                </Label>
              </div>
              <Input
                id="email"
                type="email"
                placeholder="patient@example.com"
                value={walkInData.email}
                onChange={(e) => handleWalkInChange("email", e.target.value)}
                className="mt-2"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Enter the patient's email address. If they are registered, their
                information will be automatically retrieved.
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 p-2 rounded-full">
                  <CalendarIcon2 className="h-5 w-5" />
                </div>
                <Label className="text-base font-medium">
                  Appointment Schedule
                </Label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-sm">
                    Date
                  </Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        id="date"
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {format(walkInData.appointmentDate, "PPP")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={walkInData.appointmentDate}
                        onSelect={(date) =>
                          date && handleWalkInChange("appointmentDate", date)
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time" className="text-sm">
                    Time
                  </Label>
                  <Select
                    value={walkInData.appointmentTime}
                    onValueChange={(value) =>
                      handleWalkInChange("appointmentTime", value)
                    }
                  >
                    <SelectTrigger id="time">
                      <SelectValue placeholder="Select time" />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 17 }, (_, i) => {
                        const hour = Math.floor(i / 2) + 9;
                        const minute = (i % 2) * 30;
                        return `${hour.toString().padStart(2, "0")}:${minute
                          .toString()
                          .padStart(2, "0")}`;
                      }).map((time) => (
                        <SelectItem key={time} value={time}>
                          {time}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mt-1">
                Select the date and time for this walk-in appointment. By
                default, today's date is selected.
              </p>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsWalkInDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateWalkIn}
              disabled={isCreatingWalkIn}
              className="relative"
            >
              {isCreatingWalkIn ? (
                <>
                  <span className="opacity-0">Create Appointment</span>
                  <RefreshCw className="h-4 w-4 animate-spin absolute" />
                </>
              ) : (
                "Create Appointment"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
