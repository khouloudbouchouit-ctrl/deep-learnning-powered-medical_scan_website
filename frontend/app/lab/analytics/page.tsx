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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  PieChartIcon,
  LineChart,
  Users,
  Calendar,
  Clock,
  Activity,
  Download,
  RefreshCw,
  ArrowUpDown,
  Info,
} from "lucide-react";
import {
  Tooltip as UITooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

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

export default function AdminAnalyticsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [period, setPeriod] = useState("year");

  const COLORS = [
    "#0ea5e9", // sky-500
    "#14b8a6", // teal-500
    "#f59e0b", // amber-500
    "#8b5cf6", // violet-500
    "#ec4899", // pink-500
    "#10b981", // emerald-500
  ];

  useEffect(() => {
    loadStatistics();
  }, [period]);

  const loadStatistics = async () => {
    setIsLoading(true);
    try {
      // In a real app, you might want to pass the period to the API
      const response = await fetch(
        `http://localhost:8000/api/statistics/?period=${period}`,
        {
          headers: {
            Authorization: `Token ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch statistics");
      }

      const data = await response.json();
      setStatistics(data);
    } catch (error) {
      showErrorToast({
        title: "Failed to load statistics",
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
    await loadStatistics();
    setIsRefreshing(false);
    showSuccessToast({
      title: "Analytics refreshed",
      description: "Latest data has been loaded successfully",
    });
  };

  const handleExportData = () => {
    // In a real app, this would generate and download a CSV or PDF
    showSuccessToast({
      title: "Export initiated",
      description: "Your analytics report is being generated",
    });

    // Simulate download delay
    setTimeout(() => {
      showSuccessToast({
        title: "Export complete",
        description: "Analytics report has been downloaded",
      });
    }, 1500);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">
                {" "}
                Analytics Dashboard
              </h1>
              <p className="text-blue-700 mt-1">
                {" "}
                View insights and statistics about your lab's performance
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-full sm:w-[150px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                  <SelectItem value="year">This Year</SelectItem>
                  <SelectItem value="all">All Time</SelectItem>
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                >
                  <RefreshCw
                    className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
                  />
                  <span className="sr-only">Refresh data</span>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Key metrics */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Card key={i} className="overflow-hidden border-none shadow-md">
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
            <Card className="overflow-hidden border-none shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Total Appointments
                </CardTitle>
                <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900">
                  <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statistics.total_appointments}
                </div>
                <div className="flex items-center mt-1">
                  <ArrowUpDown className="mr-1 h-3 w-3 text-green-500" />
                  <p className="text-xs text-green-500 font-medium">
                    +12% from last {period}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-none shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Completion Rate
                </CardTitle>
                <div className="p-1.5 rounded-md bg-teal-100 dark:bg-teal-900">
                  <Activity className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statistics.completion_rate}%
                </div>
                <div className="flex items-center mt-1">
                  <ArrowUpDown className="mr-1 h-3 w-3 text-green-500" />
                  <p className="text-xs text-green-500 font-medium">
                    +0.5% from last {period}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-none shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Average Tests Per Day
                </CardTitle>
                <div className="p-1.5 rounded-md bg-amber-100 dark:bg-amber-900">
                  <BarChart3 className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statistics.avg_tests_per_day}
                </div>
                <div className="flex items-center mt-1">
                  <ArrowUpDown className="mr-1 h-3 w-3 text-green-500" />
                  <p className="text-xs text-green-500 font-medium">
                    +3.2 from last {period}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card className="overflow-hidden border-none shadow-md">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="flex items-center gap-1">
                  <CardTitle className="text-sm font-medium">
                    Patient Satisfaction
                  </CardTitle>
                  <TooltipProvider>
                    <UITooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">Based on 856 patient reviews</p>
                      </TooltipContent>
                    </UITooltip>
                  </TooltipProvider>
                </div>
                <div className="p-1.5 rounded-md bg-violet-100 dark:bg-violet-900">
                  <Users className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {statistics.patient_satisfaction}/5
                </div>
                <div className="flex items-center mt-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <svg
                        key={i}
                        className={`h-3 w-3 ${
                          i < Math.floor(statistics.patient_satisfaction)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-gray-300 fill-gray-300"
                        }`}
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                      >
                        <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
                      </svg>
                    ))}
                  </div>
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

        {/* Tabs for different analytics views */}
        {!isLoading && statistics && (
          <Tabs defaultValue="appointments" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
              <TabsTrigger value="appointments">Appointments</TabsTrigger>
              <TabsTrigger value="tests">Test Types</TabsTrigger>
              <TabsTrigger value="demographics">Demographics</TabsTrigger>
            </TabsList>

            <TabsContent value="appointments" className="space-y-6">
              <Card className="overflow-hidden border-none shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Monthly Appointments</CardTitle>
                      <CardDescription>
                        Number of appointments per month
                      </CardDescription>
                    </div>
                    <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900">
                      <LineChart className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={statistics.monthly_appointments}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <defs>
                          <linearGradient
                            id="colorAppointments"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="#3b82f6"
                              stopOpacity={0.8}
                            />
                            <stop
                              offset="95%"
                              stopColor="#3b82f6"
                              stopOpacity={0.1}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#f1f5f9"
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
                          labelStyle={{
                            fontWeight: "bold",
                            marginBottom: "4px",
                          }}
                        />
                        <Legend />
                        <Area
                          type="monotone"
                          dataKey="value"
                          name="Appointments"
                          stroke="#3b82f6"
                          fillOpacity={1}
                          fill="url(#colorAppointments)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
                <CardFooter className="border-t bg-muted/20 px-6 py-3">
                  <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                    <div>Updated {new Date().toLocaleDateString()}</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0"
                      onClick={handleExportData}
                    >
                      <Download className="h-3 w-3 mr-1" /> Export
                    </Button>
                  </div>
                </CardFooter>
              </Card>

              <Card className="overflow-hidden border-none shadow-md">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Appointments by Day of Week</CardTitle>
                      <CardDescription>
                        Distribution of appointments across weekdays
                      </CardDescription>
                    </div>
                    <div className="p-1.5 rounded-md bg-teal-100 dark:bg-teal-900">
                      <BarChart3 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={statistics.weekday_distribution}
                        margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#f1f5f9"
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
                          labelStyle={{
                            fontWeight: "bold",
                            marginBottom: "4px",
                          }}
                        />
                        <Legend />
                        <Bar
                          dataKey="value"
                          name="Appointments"
                          fill="#14b8a6"
                          radius={[4, 4, 0, 0]}
                          barSize={36}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
                <CardFooter className="border-t bg-muted/20 px-6 py-3">
                  <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                    <div>Updated {new Date().toLocaleDateString()}</div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-auto p-0"
                      onClick={handleExportData}
                    >
                      <Download className="h-3 w-3 mr-1" /> Export
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            </TabsContent>

            <TabsContent value="tests" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Test Types Distribution</CardTitle>
                        <CardDescription>
                          Breakdown of test types performed
                        </CardDescription>
                      </div>
                      <div className="p-1.5 rounded-md bg-violet-100 dark:bg-violet-900">
                        <PieChartIcon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statistics.test_type_distribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={150}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) =>
                              `${name}: ${(percent * 100).toFixed(0)}%`
                            }
                          >
                            {statistics.test_type_distribution.map(
                              (entry, index) => (
                                <Cell
                                  key={`cell-${index}`}
                                  fill={COLORS[index % COLORS.length]}
                                />
                              )
                            )}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "0.5rem",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              padding: "8px 12px",
                            }}
                            formatter={(value, name) => [
                              `${value} tests`,
                              name,
                            ]}
                          />
                          <Legend
                            layout="horizontal"
                            verticalAlign="bottom"
                            align="center"
                            iconSize={10}
                            iconType="circle"
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/20 px-6 py-3">
                    <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                      <div>Updated {new Date().toLocaleDateString()}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0"
                        onClick={handleExportData}
                      >
                        <Download className="h-3 w-3 mr-1" /> Export
                      </Button>
                    </div>
                  </CardFooter>
                </Card>

                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Test Result Turnaround Time</CardTitle>
                        <CardDescription>
                          Average time to deliver test results (hours)
                        </CardDescription>
                      </div>
                      <div className="p-1.5 rounded-md bg-amber-100 dark:bg-amber-900">
                        <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={statistics.test_turnaround_time}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                          layout="vertical"
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={true}
                            vertical={false}
                            stroke="#f1f5f9"
                          />
                          <XAxis
                            type="number"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fontSize: 12 }}
                            width={120}
                          />
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "0.5rem",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              padding: "8px 12px",
                            }}
                            formatter={(value) => [
                              `${value} hours`,
                              "Turnaround Time",
                            ]}
                          />
                          <Legend />
                          <Bar
                            dataKey="value"
                            name="Hours"
                            fill="#f59e0b"
                            radius={[0, 4, 4, 0]}
                            barSize={20}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/20 px-6 py-3">
                    <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                      <div>Updated {new Date().toLocaleDateString()}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0"
                        onClick={handleExportData}
                      >
                        <Download className="h-3 w-3 mr-1" /> Export
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="demographics" className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Patient Age Distribution</CardTitle>
                        <CardDescription>
                          Breakdown of patients by age group
                        </CardDescription>
                      </div>
                      <div className="p-1.5 rounded-md bg-blue-100 dark:bg-blue-900">
                        <BarChart3 className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={statistics.patient_age_distribution}
                          margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#f1f5f9"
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
                            formatter={(value) => [
                              `${value} patients`,
                              "Count",
                            ]}
                          />
                          <Legend />
                          <Bar
                            dataKey="value"
                            name="Patients"
                            fill="#3b82f6"
                            radius={[4, 4, 0, 0]}
                            barSize={36}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/20 px-6 py-3">
                    <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                      <div>Updated {new Date().toLocaleDateString()}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0"
                        onClick={handleExportData}
                      >
                        <Download className="h-3 w-3 mr-1" /> Export
                      </Button>
                    </div>
                  </CardFooter>
                </Card>

                <Card className="overflow-hidden border-none shadow-md">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Gender Distribution</CardTitle>
                        <CardDescription>
                          Breakdown of patients by gender
                        </CardDescription>
                      </div>
                      <div className="p-1.5 rounded-md bg-violet-100 dark:bg-violet-900">
                        <PieChartIcon className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={statistics.gender_distribution}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={150}
                            fill="#8884d8"
                            dataKey="value"
                            label={({ name, percent }) =>
                              `${name}: ${(percent * 100).toFixed(0)}%`
                            }
                          >
                            <Cell fill="#3b82f6" />
                            <Cell fill="#ec4899" />
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: "rgba(255, 255, 255, 0.95)",
                              borderRadius: "0.5rem",
                              border: "none",
                              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.1)",
                              padding: "8px 12px",
                            }}
                            formatter={(value, name) => [
                              `${value} patients`,
                              name,
                            ]}
                          />
                          <Legend
                            layout="horizontal"
                            verticalAlign="bottom"
                            align="center"
                            iconSize={10}
                            iconType="circle"
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t bg-muted/20 px-6 py-3">
                    <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                      <div>Updated {new Date().toLocaleDateString()}</div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-auto p-0"
                        onClick={handleExportData}
                      >
                        <Download className="h-3 w-3 mr-1" /> Export
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </AdminLayout>
  );
}
