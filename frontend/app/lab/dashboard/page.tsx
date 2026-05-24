"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin-layout";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  Clock,
  FileText,
  Users,
  TrendingUp,
  Activity,
  BarChart,
  RefreshCw,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import {
  AreaChart,
  Area,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { getAdminAppointments, type Appointment } from "@/utils/api";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Define the statistics interface
interface Statistics {
  total_patients: number;
  total_appointments: number;
  pending_appointments: number;
  today_appointments: number;
  completion_rate: number;
  avg_tests_per_day: number;
  patient_satisfaction: number;
  monthly_appointments: { name: string; value: number }[];
  test_type_distribution: { name: string; value: number }[];
  weekday_distribution: { name: string; value: number }[];
  patient_age_distribution: { name: string; value: number }[];
  gender_distribution: { name: string; value: number }[];
  test_turnaround_time: { name: string; value: number }[];
}

export default function AdminDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>(
    []
  );
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Fetch statistics
      const statsResponse = await fetch(
        "http://localhost:8000/api/statistics/",
        {
          headers: {
            Authorization: `Token ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (!statsResponse.ok) {
        throw new Error("Failed to fetch statistics");
      }

      const statsData = await statsResponse.json();
      setStatistics(statsData);

      // Fetch recent appointments
      const appointments = await getAdminAppointments({
        start_date: new Date(new Date().setDate(new Date().getDate() - 7))
          .toISOString()
          .split("T")[0],
        end_date: new Date(new Date().setDate(new Date().getDate() + 7))
          .toISOString()
          .split("T")[0],
      });

      // Sort by appointment date (descending) and take the most recent 5
      console.log("Fetched appointments:", appointments);
      appointments.sort(
        (a, b) =>
          new Date(b.appointment_date).getTime() -
          new Date(a.appointment_date).getTime()
      );
      setRecentAppointments(appointments.slice(0, 5));
    } catch (error) {
      showErrorToast({
        title: "Error loading dashboard data",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadDashboardData();
    setIsRefreshing(false);
    showSuccessToast({
      title: "Dashboard refreshed",
      description: "Latest data has been loaded successfully",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Helper function to get status text from state code
  const getStatusText = (state: string) => {
    switch (state) {
      case "P":
        return "Pending";
      case "A":
        return "Confirmed";
      case "C":
        return "Cancelled";
      case "R":
        return "Rejected";
      case "F":
        return "Finished";
      case "M":
        return "Missed";
      case "D":
        return "Done";
      default:
        return state;
    }
  };

  // Helper function to get status badge variant
  const getStatusBadgeVariant = (state: string) => {
    switch (state) {
      case "P":
        return "warning";
      case "A":
        return "success";
      case "C":
      case "R":
        return "destructive";
      case "F":
      case "D":
        return "info";
      case "M":
        return "outline";
      default:
        return "default";
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">
                {" "}
                Admin Dashboard
              </h1>
              <p className="text-blue-700 mt-1">
                Welcome back! Here's an overview of your lab's activity
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="w-full sm:w-auto flex items-center gap-2"
            >
              <RefreshCw
                className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              {isRefreshing ? "Refreshing..." : "Refresh Data"}
            </Button>
          </div>
        </div>

        <Tabs
          defaultValue="overview"
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="appointments">Appointments</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Stat cards */}
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <Card
                    key={i}
                    className="overflow-hidden border-none shadow-md"
                  >
                    <CardContent className="p-6">
                      <Skeleton className="h-8 w-1/2 mb-2" />
                      <Skeleton className="h-12 w-1/3 mb-2" />
                      <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : statistics ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-teal-50 to-emerald-50 dark:from-teal-950/20 dark:to-emerald-950/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900">
                        <Calendar className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-400 animate-pulse"
                      >
                        Today
                      </Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      Today's Appointments
                    </h3>
                    <div className="text-3xl font-bold mb-1">
                      {statistics.today_appointments}
                    </div>
                    <div className="flex items-center justify-between">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-teal-600 dark:text-teal-400"
                        asChild
                      >
                        <Link
                          href="/lab/appointments"
                          className="flex items-center gap-1 text-xs"
                        >
                          View all <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-900">
                        <FileText className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-400 animate-pulse"
                      >
                        Pending
                      </Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      Pending Results
                    </h3>
                    <div className="text-3xl font-bold mb-1">
                      {statistics.pending_appointments}
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        Need to be uploaded
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-amber-600 dark:text-amber-400"
                        asChild
                      >
                        <Link
                          href="/lab/results"
                          className="flex items-center gap-1 text-xs"
                        >
                          Upload <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                        <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-400 animate-pulse"
                      >
                        Growing
                      </Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      Total Patients
                    </h3>
                    <div className="text-3xl font-bold mb-1">
                      {statistics.total_patients}
                    </div>
                    <div className="flex items-center justify-between">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-blue-600 dark:text-blue-400"
                        asChild
                      >
                        <Link
                          href="/lab/patients"
                          className="flex items-center gap-1 text-xs"
                        >
                          View all <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900">
                        <Clock className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                      </div>
                      <Badge
                        variant="outline"
                        className="bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-400 animate-pulse"
                      >
                        Excellent
                      </Badge>
                    </div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-1">
                      Completion Rate
                    </h3>
                    <div className="text-3xl font-bold mb-1">
                      {statistics.completion_rate}%
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-muted-foreground">
                        Results delivered on time
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto text-purple-600 dark:text-purple-400"
                        asChild
                      >
                        <Link
                          href="/lab/analytics"
                          className="flex items-center gap-1 text-xs"
                        >
                          Details <ChevronRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <div className="p-8 text-center">
                <p>Failed to load statistics</p>
                <Button onClick={handleRefresh} className="mt-4">
                  Try Again
                </Button>
              </div>
            )}

            {/* Charts */}
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2">
                {[1, 2].map((i) => (
                  <Card
                    key={i}
                    className="overflow-hidden border-none shadow-md"
                  >
                    <CardHeader className="pb-0">
                      <Skeleton className="h-6 w-1/3 mb-2" />
                      <Skeleton className="h-4 w-1/2" />
                    </CardHeader>
                    <CardContent>
                      <Skeleton className="h-[300px] w-full mt-4" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : statistics ? (
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader className="pb-0">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold">
                        Weekly Appointments
                      </CardTitle>
                      <div className="p-1.5 rounded-md bg-teal-100 dark:bg-teal-900">
                        <BarChart className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                      </div>
                    </div>
                    <CardDescription>
                      Number of appointments per day this week
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={statistics.weekday_distribution}
                          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient
                              id="colorGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#14b8a6"
                                stopOpacity={0.8}
                              />
                              <stop
                                offset="100%"
                                stopColor="#14b8a6"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            strokeOpacity={0.2}
                            vertical={false}
                          />
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "0.5rem",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              padding: "8px 12px",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#14b8a6"
                            strokeWidth={2}
                            fill="url(#colorGradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader className="pb-0">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg font-semibold">
                        Test Types
                      </CardTitle>
                      <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900">
                        <Activity className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <CardDescription>
                      Distribution of test types this month
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[300px] mt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                          data={statistics.test_type_distribution}
                          margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                        >
                          <defs>
                            <linearGradient
                              id="areaGradient"
                              x1="0"
                              y1="0"
                              x2="0"
                              y2="1"
                            >
                              <stop
                                offset="0%"
                                stopColor="#3b82f6"
                                stopOpacity={0.8}
                              />
                              <stop
                                offset="100%"
                                stopColor="#3b82f6"
                                stopOpacity={0.1}
                              />
                            </linearGradient>
                          </defs>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            strokeOpacity={0.2}
                            vertical={false}
                          />
                          <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "0.5rem",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              padding: "8px 12px",
                            }}
                          />
                          <Area
                            type="monotone"
                            dataKey="value"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            fill="url(#areaGradient)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="appointments" className="space-y-6">
            <Card className="overflow-hidden border-none shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-semibold">
                      Recent Appointments
                    </CardTitle>
                    <CardDescription>
                      Today's scheduled appointments
                    </CardDescription>
                  </div>
                  <div className="p-2 rounded-lg bg-teal-100 dark:bg-teal-900">
                    <TrendingUp className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoading ? (
                    <div className="space-y-4">
                      {[1, 2, 3].map((i) => (
                        <div
                          key={i}
                          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 p-4 border rounded-xl"
                        >
                          <div className="space-y-2 w-full">
                            <Skeleton className="h-5 w-1/3" />
                            <div className="flex gap-4">
                              <Skeleton className="h-4 w-1/4" />
                              <Skeleton className="h-4 w-1/4" />
                            </div>
                            <div className="flex gap-2">
                              <Skeleton className="h-5 w-16 rounded-full" />
                              <Skeleton className="h-5 w-24" />
                            </div>
                          </div>
                          <Skeleton className="h-9 w-24" />
                        </div>
                      ))}
                    </div>
                  ) : recentAppointments.length > 0 ? (
                    <div className="divide-y">
                      {recentAppointments.map((appointment) => (
                        <div
                          key={appointment.id}
                          className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-4 hover:bg-muted/20 transition-colors rounded-lg px-2"
                        >
                          <div className="space-y-2">
                            <div className="font-medium">
                              {appointment.user?.name || appointment.email}
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4 text-teal-500" />
                                <span>
                                  {formatDate(appointment.appointment_date)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4 text-teal-500" />
                                <span>
                                  {formatTime(appointment.appointment_date)}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant={getStatusBadgeVariant(
                                  appointment.state
                                )}
                                className="capitalize"
                              >
                                {getStatusText(appointment.state)}
                              </Badge>
                              <span className="text-sm font-medium">
                                {appointment.type}
                              </span>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            className="md:self-center group"
                            asChild
                          >
                            <Link
                              href={`/lab/appointments?id=${appointment.id}`}
                              className="flex items-center gap-1"
                            >
                              View Details
                              <ArrowUpRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                            </Link>
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                        <Calendar className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium mb-2">
                        No Appointments
                      </h3>
                      <p className="text-muted-foreground mb-4 max-w-md mx-auto">
                        There are no recent appointments scheduled. New
                        appointments will appear here.
                      </p>
                    </div>
                  )}

                  <div className="flex justify-center pt-4">
                    <Button asChild>
                      <Link
                        href="/lab/appointments"
                        className="flex items-center gap-1"
                      >
                        View All Appointments
                        <ChevronRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
