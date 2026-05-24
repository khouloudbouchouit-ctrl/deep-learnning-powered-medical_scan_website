"use client";

import type React from "react";

import { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { PatientLayout } from "@/components/patient-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Upload,
  AlertTriangle,
  FileText,
  Loader2,
  Download,
  Trash2,
  Calendar,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  ArrowUpRight,
  FileBarChart2,
  Sparkles,
  Microscope,
  Stethoscope,
  Pill,
  BarChart3,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import {
  getMedicalRecords,
  getAIScans,
  performAIScan,
  deleteAIScan,
  type MedicalRecord,
  type AIScan,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import autoTable from "jspdf-autotable";
import { jsPDF } from "jspdf";
import { useAuth } from "@/utils/auth-context";

const TEST_TYPES = [
  { value: "lung_disease", label: "Lung Disease" },
  { value: "bone", label: "X-Ray" },
  { value: "blood-test", label: "Blood Test" },
  { value: "urinalysis", label: "Urinalysis" },
  { value: "glucose", label: "Blood Glucose" },
  { value: "cholesterol", label: "Cholesterol Panel" },
  { value: "thyroid", label: "Thyroid Panel" },
  { value: "complete-blood-count", label: "Complete Blood Count" },
  { value: "liver-function", label: "Liver Function Test" },
  { value: "kidney-function", label: "Kidney Function Test" },
];

export default function AIAnalysisPage() {
  const searchParams = useSearchParams();
  const recordIdParam = searchParams.get("recordId");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for medical records and AI scans
  const [isLoading, setIsLoading] = useState(true);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [aiScans, setAiScans] = useState<AIScan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRecords, setFilteredRecords] = useState<MedicalRecord[]>([]);
  const [recordTypeFilter, setRecordTypeFilter] = useState<string>("all");

  // AI scan state
  const [isPerformingScan, setIsPerformingScan] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState<string>("");

  // Premium state
  const { isPremium, checkAuth } = useAuth();

  // Upload dialog
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    type: "",
    description: "",
    image: null as File | null,
  });

  // Download state
  const [isDownloading, setIsDownloading] = useState<Record<string, boolean>>(
    {}
  );

  useEffect(() => {
    loadData();

    // If recordId is provided in URL, start AI scan
    if (recordIdParam) {
      setSelectedRecordId(recordIdParam);
      handlePerformAiScan(recordIdParam);
    }

    checkAuth();
  }, [recordIdParam]);

  useEffect(() => {
    filterRecords();
  }, [searchQuery, records, recordTypeFilter]);

  const filterRecords = () => {
    let filtered = [...records];

    // Filter by search query
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (record) =>
          record.type.toLowerCase().includes(query) ||
          record.description.toLowerCase().includes(query)
      );
    }

    // Filter by record type
    if (recordTypeFilter !== "all") {
      filtered = filtered.filter((record) => record.type === recordTypeFilter);
    }

    setFilteredRecords(filtered);
  };

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [recordsData, scansData] = await Promise.all([
        getMedicalRecords(),
        getAIScans(),
      ]);

      setRecords(recordsData);
      setFilteredRecords(recordsData);
      setAiScans(scansData);
    } catch (error) {
      showErrorToast({
        title: "Failed to load data",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePerformAiScan = async (recordId: string) => {
    if (!recordId) {
      showErrorToast({
        title: "Missing information",
        description: "Please select a medical record",
      });
      return;
    }

    setIsPerformingScan(true);
    try {
      await performAIScan({
        medical_record: recordId,
      });

      showSuccessToast({
        title: "AI scan performed",
        description: "The AI scan has been performed successfully",
      });

      // Reload scans
      loadData();
    } catch (error) {
      showErrorToast({
        title: "Failed to perform AI scan",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsPerformingScan(false);
    }
  };

  const handleDeleteAiScan = async (id: string) => {
    try {
      await deleteAIScan(id);

      showSuccessToast({
        title: "AI scan deleted",
        description: "The AI scan has been deleted successfully",
      });

      // Remove the deleted scan from state
      setAiScans(aiScans.filter((scan) => scan.id !== id));
    } catch (error) {
      showErrorToast({
        title: "Failed to delete AI scan",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    }
  };

  const getRecordById = (id: string) => {
    return records.find((record) => record.id === id);
  };

  // Handle upload functionality
  const handleUploadClick = () => {
    if (isPremium) {
      setIsUploadDialogOpen(true);
    }
  };

  const handleTypeChange = (value: string) => {
    setUploadFormData((prev) => ({ ...prev, type: value }));
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    setUploadFormData((prev) => ({ ...prev, description: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadFormData((prev) => ({ ...prev, image: e.target.files![0] }));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !uploadFormData.type ||
      !uploadFormData.description ||
      !uploadFormData.image
    ) {
      showErrorToast({
        title: "Missing information",
        description: "Please fill in all fields and select an image",
      });
      return;
    }

    setIsUploading(true);
    try {
      // Create form data for the API request
      const apiFormData = new FormData();
      apiFormData.append("type", uploadFormData.type);
      apiFormData.append("description", uploadFormData.description);
      apiFormData.append("image", uploadFormData.image);

      // Get the auth token from localStorage or your auth context
      const token = localStorage.getItem("authToken") || "";

      // Make the API request
      const response = await fetch(
        "http://localhost:8000/api/create_uploaded_record/",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${token}`,
          },
          body: apiFormData,
        }
      );

      if (!response.ok) {
        throw new Error(`Upload failed with status: ${response.status}`);
      }

      const data = await response.json();

      showSuccessToast({
        title: "Medical record uploaded",
        description: "The medical record has been uploaded successfully",
      });

      // Reset form
      setUploadFormData({
        type: "",
        description: "",
        image: null,
      });

      // Close dialog and reload data
      setIsUploadDialogOpen(false);
      loadData();
    } catch (error) {
      showErrorToast({
        title: "Upload failed",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsUploading(false);
    }
  };

  // Handle download AI scan result
  const handleDownloadScan = (scan: AIScan) => {
    setIsDownloading((prev) => ({ ...prev, [scan.id]: true }));

    try {
      const record = getRecordById(scan.medical_record);
      const doc = new jsPDF();

      // Add title
      doc.setFontSize(20);
      doc.text("AI Scan Result", 105, 15, { align: "center" });

      // Add scan information
      doc.setFontSize(12);
      doc.text("Scan Information", 14, 30);

      // Create table with scan details
      autoTable(doc, {
        startY: 35,
        head: [["Property", "Value"]],
        body: [
          ["Scan ID", scan.id],
          ["AI Model", scan.model],
          ["Result", scan.predicted_class],
          ["Confidence", scan.confidence_score],

          ["Description", scan.description],
          ["Created On", new Date(scan.creation_date).toLocaleDateString()],
          //["Record Type", record ? record.type : "Unknown"],
          ["Record Description", record ? record.description : "Unknown"],
        ],
        theme: "grid",
        headStyles: { fillColor: [41, 128, 185], textColor: 255 },
        alternateRowStyles: { fillColor: [240, 240, 240] },
      });

      // Add disclaimer
      const disclaimer =
        "This AI scan result is for informational purposes only and should not be considered as a medical diagnosis. Please consult with a healthcare professional for proper medical advice.";
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(disclaimer, 14, pageHeight - 20, { maxWidth: 180 });

      // Save the PDF
      doc.save(`AI_Scan_${scan.id}.pdf`);

      showSuccessToast({
        title: "Download complete",
        description: "AI scan result has been downloaded successfully",
      });
    } catch (error) {
      showErrorToast({
        title: "Download failed",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsDownloading((prev) => ({ ...prev, [scan.id]: false }));
    }
  };

  // Get unique record types for filter
  const recordTypes = Array.from(new Set(records.map((record) => record.type)));

  return (
    <PatientLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-cyan-50 to-teal-50 rounded-2xl p-8 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-teal-900">
                AI Health Analysis
              </h1>
              <p className="text-teal-700 mt-2 max-w-2xl">
                Leverage advanced AI technology to gain deeper insights from
                your medical records and test results
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isPremium ? (
                <Badge className="bg-green-100 text-green-800 px-3 py-1.5 text-sm">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Premium Active
                </Badge>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  asChild
                  className="bg-white border-teal-200 text-teal-700 hover:bg-teal-50"
                >
                  <Link href="/patient/premium">
                    <Sparkles className="h-4 w-4 mr-2 text-teal-500" />
                    Upgrade to Premium
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-teal-100 rounded-full p-3">
                  <FileText className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Available Records
                  </p>
                  <p className="text-2xl font-bold">{records.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-cyan-100 rounded-full p-3">
                  <Zap className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    AI Analyses
                  </p>
                  <p className="text-2xl font-bold">{aiScans.length}</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-emerald-100 rounded-full p-3">
                  <CheckCircle className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Positive Results
                  </p>
                  <p className="text-2xl font-bold">
                    {aiScans.filter((scan) => scan.result).length}
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-sm">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-amber-100 rounded-full p-3">
                  <Zap className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    Available Models
                  </p>
                  <p className="text-2xl font-bold">1</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <Tabs defaultValue="results" className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
            <TabsList className="h-10 p-1 bg-gray-100">
              <TabsTrigger
                value="results"
                className="h-8 px-4 data-[state=active]:bg-teal-600 data-[state=active]:text-white"
              >
                <FileText className="h-4 w-4 mr-2" />
                Available Records
              </TabsTrigger>
              <TabsTrigger
                value="scans"
                className="h-8 px-4 data-[state=active]:bg-teal-600 data-[state=active]:text-white"
              >
                <Zap className="h-4 w-4 mr-2" />
                AI Scans
                <Badge className="ml-2 bg-gray-100 text-gray-700 hover:bg-gray-100">
                  {aiScans.length}
                </Badge>
              </TabsTrigger>
              <TabsTrigger
                value="upload"
                className="h-8 px-4 data-[state=active]:bg-teal-600 data-[state=active]:text-white"
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Results
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="search"
                  placeholder="Search records..."
                  className="pl-10 w-full sm:w-[250px] border-gray-200 focus:border-teal-500 focus:ring-teal-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-md px-3 py-1.5 text-sm">
                <Filter className="h-4 w-4 text-gray-500" />
                <Select
                  value={recordTypeFilter}
                  onValueChange={setRecordTypeFilter}
                >
                  <SelectTrigger className="border-0 p-0 h-auto shadow-none focus:ring-0 min-w-[120px]">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {recordTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <TabsContent value="results" className="space-y-6 mt-0">
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Card
                    key={i}
                    className="border border-gray-200 animate-pulse"
                  >
                    <CardHeader className="pb-2">
                      <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-200 rounded w-2/3 mb-4"></div>
                      <div className="flex justify-between">
                        <div className="h-8 bg-gray-200 rounded w-24"></div>
                        <div className="h-8 bg-gray-200 rounded w-24"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredRecords.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredRecords.map((record) => (
                  <Card
                    key={record.id}
                    className="border-gray-200 hover:border-teal-200 transition-colors shadow-sm hover:shadow-md"
                  >
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">
                            {record.type}
                          </CardTitle>
                          <CardDescription>
                            {new Date(record.creation_date).toLocaleDateString(
                              "en-US",
                              {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              }
                            )}
                          </CardDescription>
                        </div>
                        <Badge className="bg-cyan-100 text-cyan-800 border-none">
                          {record.type}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                        {record.description}
                      </p>

                      {record.results && (
                        <div className="mt-4 mb-4">
                          <h4 className="text-sm font-medium mb-2 flex items-center">
                            <BarChart3 className="h-4 w-4 mr-1 text-teal-600" />
                            Key Results
                          </h4>
                          <div className="bg-gray-50 p-3 rounded-md text-sm">
                            <pre className="whitespace-pre-wrap font-sans line-clamp-3">
                              {record.results}
                            </pre>
                          </div>
                        </div>
                      )}
                    </CardContent>
                    <CardFooter className="border-t pt-4 flex justify-between">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="text-teal-600 border-teal-200 hover:bg-teal-50"
                      >
                        <Link href={`/patient/medical-folder`}>
                          <FileText className="h-4 w-4 mr-2" /> View Details
                        </Link>
                      </Button>
                      <Button
                        onClick={() => {
                          setSelectedRecordId(record.id);
                          handlePerformAiScan(record.id);
                        }}
                        size="sm"
                        className="bg-teal-600 hover:bg-teal-700 text-white"
                        disabled={isPerformingScan}
                      >
                        {isPerformingScan ? (
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <Zap className="h-4 w-4 mr-2" />
                        )}
                        {isPerformingScan ? "Analyzing..." : "Analyze"}
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="border-gray-200 shadow-sm">
                <CardContent className="p-8 text-center">
                  <div className="mx-auto w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                    <FileText className="h-10 w-10 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">
                    No Medical Records Found
                  </h3>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    {searchQuery || recordTypeFilter !== "all"
                      ? "No medical records match your search criteria. Try adjusting your filters."
                      : "You don't have any medical records available for analysis."}
                  </p>
                  {searchQuery || recordTypeFilter !== "all" ? (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("");
                        setRecordTypeFilter("all");
                      }}
                    >
                      Clear Filters
                    </Button>
                  ) : (
                    <Button
                      asChild
                      className="bg-teal-600 hover:bg-teal-700 text-white"
                    >
                      <Link href="/patient/medical-folder">
                        View Medical Folder
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="scans" className="space-y-6 mt-0">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card
                    key={i}
                    className="border border-gray-200 animate-pulse"
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div className="space-y-2">
                          <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                          <div className="h-4 bg-gray-200 rounded w-full"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                        <div className="flex gap-2">
                          <div className="h-8 bg-gray-200 rounded w-24"></div>
                          <div className="h-8 bg-gray-200 rounded w-24"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : aiScans.length > 0 ? (
              <div className="space-y-4">
                {aiScans.map((scan) => {
                  const record = getRecordById(scan.medical_record);
                  return (
                    <Card
                      key={scan.id}
                      className="border-gray-200 hover:border-teal-200 transition-colors shadow-sm hover:shadow-md overflow-hidden"
                    >
                      <CardHeader className="pb-2 bg-gradient-to-r from-teal-50 to-cyan-50">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-teal-100 flex items-center justify-center">
                              <Zap className="h-6 w-6 text-teal-600" />
                            </div>
                            <div>
                              <CardTitle className="text-xl">
                                {scan.model}
                              </CardTitle>
                              <CardDescription>
                                {new Date(
                                  scan.creation_date
                                ).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })}
                              </CardDescription>
                            </div>
                          </div>
                          <Badge
                            className={`border-none ${
                              scan.predicted_class === "Normal"
                                ? "bg-green-100 text-green-800"
                                : "bg-yellow-100 text-yellow-800"
                            }`}
                          >
                            {scan.predicted_class === "Normal" ? (
                              <>
                                <CheckCircle className="h-3.5 w-3.5 mr-1" />{" "}
                                Healthy
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5 mr-1" />{" "}
                                {scan.predicted_class}
                              </>
                            )}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <div className="space-y-4">
                          <p className="text-sm text-gray-600">
                            {scan.description}
                          </p>

                          {record && (
                            <div className="bg-gray-50 p-4 rounded-md">
                              <h4 className="text-sm font-medium mb-2 flex items-center">
                                <FileText className="h-4 w-4 mr-1 text-teal-600" />
                                Associated Record
                              </h4>
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                  <p className="text-sm font-medium">
                                    {record.type}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {record.description}
                                  </p>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                  className="text-teal-600 border-teal-200 hover:bg-teal-50"
                                >
                                  <Link href={`/patient/medical-folder`}>
                                    View Record
                                  </Link>
                                </Button>
                              </div>
                            </div>
                          )}

                          {scan.suggestion && (
                            <div className="bg-cyan-50 p-4 rounded-md">
                              <h4 className="text-sm font-medium mb-2 flex items-center">
                                <Stethoscope className="h-4 w-4 mr-1 text-cyan-600" />
                                Suggested Specialist
                              </h4>
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                  <p className="text-sm font-medium">
                                    {scan.suggestion.name}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    {scan.suggestion.phone}
                                  </p>
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="text-cyan-600 border-cyan-200 hover:bg-cyan-50"
                                >
                                  <ArrowUpRight className="h-4 w-4 mr-1" />
                                  Contact
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="border-t pt-4 flex justify-between">
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(scan.creation_date).toLocaleDateString()}
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-teal-600 border-teal-200 hover:bg-teal-50"
                            onClick={() => handleDownloadScan(scan)}
                            disabled={isDownloading[scan.id]}
                          >
                            {isDownloading[scan.id] ? (
                              <Loader2 className="h-4 w-4 animate-spin mr-1" />
                            ) : (
                              <Download className="h-4 w-4 mr-1" />
                            )}
                            {isDownloading[scan.id]
                              ? "Downloading..."
                              : "Download PDF"}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-200"
                            onClick={() => handleDeleteAiScan(scan.id)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="border-gray-200 shadow-sm">
                <CardContent className="p-8 text-center">
                  <div className="mx-auto w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                    <Zap className="h-10 w-10 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">No AI Scans Yet</h3>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    You haven't performed any AI analysis on your medical
                    records yet. Select a medical record and click "Analyze" to
                    get started.
                  </p>
                  <Button
                    asChild
                    className="bg-teal-600 hover:bg-teal-700 text-white"
                  >
                    <Link href="/patient/medical-folder">
                      <FileText className="h-4 w-4 mr-2" />
                      View Medical Records
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="upload" className="mt-0">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader className="bg-gradient-to-r from-teal-50 to-cyan-50">
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-teal-600" />
                  Upload Test Results
                </CardTitle>
                <CardDescription>
                  Upload your test results for AI analysis
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {!isPremium && (
                  <Alert className="bg-amber-50 border-amber-200 text-amber-800">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <AlertTitle className="text-amber-800">
                      Premium Feature
                    </AlertTitle>
                    <AlertDescription className="text-amber-700">
                      Uploading external test results for AI analysis is a
                      premium feature. Upgrade to access this and other premium
                      features.
                    </AlertDescription>
                  </Alert>
                )}

                <div className="border-2 border-dashed rounded-lg p-8 text-center bg-gray-50">
                  <div className="mx-auto w-20 h-20 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                    <Upload className="h-10 w-10 text-teal-600" />
                  </div>
                  <h3 className="text-xl font-medium mb-2">
                    Upload your test results
                  </h3>
                  <p className="text-sm text-gray-500 mt-1 mb-6 max-w-md mx-auto">
                    Drag and drop your PDF or image files, or click to browse.
                    Our AI will analyze your results and provide insights.
                  </p>
                  <Button
                    disabled={!isPremium}
                    onClick={handleUploadClick}
                    className={
                      isPremium
                        ? "bg-teal-600 hover:bg-teal-700 text-white"
                        : ""
                    }
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Files
                  </Button>
                </div>

                {!isPremium && (
                  <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg p-6 mt-6">
                    <div className="flex flex-col md:flex-row items-center gap-4">
                      <div className="h-14 w-14 rounded-full bg-teal-100 flex items-center justify-center flex-shrink-0">
                        <Sparkles className="h-7 w-7 text-teal-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-medium mb-1">
                          Unlock Premium Features
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                          Upgrade to premium to upload external test results,
                          get advanced AI analysis, and receive personalized
                          health insights.
                        </p>
                        <Button
                          asChild
                          className="bg-teal-600 hover:bg-teal-700 text-white"
                        >
                          <Link href="/patient/premium">
                            Upgrade to Premium
                          </Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Upload Dialog */}
      <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Upload className="h-5 w-5 text-teal-600" />
              Upload Medical Record
            </DialogTitle>
            <DialogDescription>
              Upload a medical record for AI analysis
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleUploadSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="record-type">Record Type</Label>
                <Select
                  value={uploadFormData.type}
                  onValueChange={handleTypeChange}
                >
                  <SelectTrigger id="record-type">
                    <SelectValue placeholder="Select record type" />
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
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Enter a description of the medical record"
                  value={uploadFormData.description}
                  onChange={handleDescriptionChange}
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">Upload Image</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center bg-gray-50">
                  <div className="mx-auto w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center mb-4">
                    <Upload className="h-5 w-5 text-teal-600" />
                  </div>
                  <p className="text-sm text-gray-500 mt-1 mb-4">
                    {uploadFormData.image
                      ? uploadFormData.image.name
                      : "Drag and drop your image file, or click to browse"}
                  </p>
                  <Input
                    id="image"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Browse Files
                  </Button>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                type="button"
                onClick={() => setIsUploadDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUploading}
                className="bg-teal-600 hover:bg-teal-700 text-white"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Medical Record
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </PatientLayout>
  );
}
