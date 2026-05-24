"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Search,
  Edit,
  Trash2,
  User,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  Filter,
  UserPlus,
  Stethoscope,
  X,
  Check,
  AlertCircle,
} from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { showErrorToast, showSuccessToast } from "@/lib/toast"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

// Define the Doctor interface
interface Doctor {
  id: string
  name: string
  specialty: string
  phone: string
  address?: string
  email?: string
  creation_date: string
}

// Mock API functions (replace with actual API calls)
const getDoctors = async (): Promise<Doctor[]> => {
  const response = await fetch("http://localhost:8000/api/manage_doctors/", {
    method: "GET",
    headers: {
      Authorization: `Token ${localStorage.getItem("authToken")}`,
    },
  })

  if (!response.ok) {
    throw new Error("Failed to fetch doctors")
  }

  return response.json()
}

const createDoctor = async (doctor: Omit<Doctor, "id" | "creation_date">): Promise<Doctor> => {
  const response = await fetch("http://localhost:8000/api/manage_doctors/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify(doctor),
  })

  if (!response.ok) {
    throw new Error("Failed to create doctor")
  }

  return response.json()
}

const updateDoctor = async (doctor: Omit<Doctor, "creation_date">): Promise<Doctor> => {
  const response = await fetch("http://localhost:8000/api/manage_doctors/", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify(doctor),
  })

  if (!response.ok) {
    throw new Error("Failed to update doctor")
  }

  return response.json()
}

const deleteDoctor = async (id: string): Promise<{ message: string }> => {
  const response = await fetch("http://localhost:8000/api/manage_doctors/", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${localStorage.getItem("authToken")}`,
    },
    body: JSON.stringify({ id }),
  })

  if (!response.ok) {
    throw new Error("Failed to delete doctor")
  }

  return response.json()
}

export default function DoctorsPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([])
  const [activeTab, setActiveTab] = useState("all")
  const [sortBy, setSortBy] = useState<"name" | "specialty" | "date">("name")
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc")

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState<Omit<Doctor, "id" | "creation_date">>({
    name: "",
    specialty: "",
    phone: "",
    address: "",
    email: "",
  })

  // Delete confirmation dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null)

  // Specialty filter
  const [specialtyFilter, setSpecialtyFilter] = useState<string>("all")

  useEffect(() => {
    loadDoctors()
  }, [])

  useEffect(() => {
    let filtered = [...doctors]

    // Apply search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (doctor) =>
          doctor.name.toLowerCase().includes(query) ||
          doctor.specialty.toLowerCase().includes(query) ||
          (doctor.email && doctor.email.toLowerCase().includes(query)),
      )
    }

    // Apply specialty filter
    if (specialtyFilter !== "all") {
      filtered = filtered.filter((doctor) => doctor.specialty.toLowerCase() === specialtyFilter.toLowerCase())
    }

    // Apply sort
    filtered.sort((a, b) => {
      if (sortBy === "name") {
        return sortOrder === "asc" ? a.name.localeCompare(b.name) : b.name.localeCompare(a.name)
      } else if (sortBy === "specialty") {
        return sortOrder === "asc" ? a.specialty.localeCompare(b.specialty) : b.specialty.localeCompare(a.specialty)
      } else {
        return sortOrder === "asc"
          ? new Date(a.creation_date).getTime() - new Date(b.creation_date).getTime()
          : new Date(b.creation_date).getTime() - new Date(a.creation_date).getTime()
      }
    })

    setFilteredDoctors(filtered)
  }, [searchQuery, doctors, specialtyFilter, sortBy, sortOrder])

  const loadDoctors = async () => {
    setIsLoading(true)
    try {
      const data = await getDoctors()
      setDoctors(data)
      setFilteredDoctors(data)

      // Extract unique specialties for filter
      const specialties = [...new Set(data.map((doctor) => doctor.specialty.toLowerCase()))]
    } catch (error) {
      showErrorToast({
        title: "Failed to load doctors",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    await loadDoctors()
    setIsRefreshing(false)
    showSuccessToast({
      title: "Doctors list refreshed",
      description: "Latest data has been loaded successfully",
    })
  }

  const handleOpenAddDialog = () => {
    setFormData({
      name: "",
      specialty: "",
      phone: "",
      address: "",
      email: "",
    })
    setIsEditing(false)
    setIsDialogOpen(true)
  }

  const handleOpenEditDialog = (doctor: Doctor) => {
    setFormData({
      id: doctor.id,
      name: doctor.name,
      specialty: doctor.specialty,
      phone: doctor.phone,
      address: doctor.address || "",
      email: doctor.email || "",
    })
    setIsEditing(true)
    setIsDialogOpen(true)
  }

  const handleOpenDeleteDialog = (doctor: Doctor) => {
    setDoctorToDelete(doctor)
    setIsDeleteDialogOpen(true)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name || !formData.specialty || !formData.phone) {
      showErrorToast({
        title: "Missing information",
        description: "Please fill in all required fields",
      })

      return
    }

    setIsSubmitting(true)

    try {
      if (isEditing) {
        await updateDoctor(formData as Omit<Doctor, "creation_date">)
        showSuccessToast({
          title: "Doctor updated",
          description: "The doctor has been updated successfully",
        })
      } else {
        await createDoctor(formData)
        showSuccessToast({
          title: "Doctor added",
          description: "The doctor has been added successfully",
        })
      }

      setIsDialogOpen(false)
      loadDoctors()
    } catch (error) {
      showErrorToast({
        title: isEditing ? "Failed to update doctor" : "Failed to add doctor",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!doctorToDelete) return

    try {
      await deleteDoctor(doctorToDelete.id)
      showSuccessToast({
        title: "Doctor deleted",
        description: "The doctor has been deleted successfully",
      })

      setIsDeleteDialogOpen(false)
      setDoctorToDelete(null)
      loadDoctors()
    } catch (error) {
      showErrorToast({
        title: "Failed to delete doctor",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  const getSpecialtyColor = (specialty: string) => {
    const specialtyMap: Record<string, string> = {
      cardiology: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
      neurology: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
      orthopedics: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
      pediatrics: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      dermatology: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
    }

    return specialtyMap[specialty.toLowerCase()] || "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
  }

  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-blue-100 text-blue-800",
      "bg-green-100 text-green-800",
      "bg-purple-100 text-purple-800",
      "bg-amber-100 text-amber-800",
      "bg-teal-100 text-teal-800",
    ]

    // Simple hash function to get consistent color for the same name
    const hash = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return colors[hash % colors.length]
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <AdminLayout>
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">Lab Profile</h1>
              <p className="text-blue-700 mt-1">Manage doctors and specialists who work with your lab</p>
            </div>
            <div className="flex gap-2">
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={handleRefresh}
                disabled={isRefreshing}
                className="shrink-0"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                <span className="sr-only">Refresh</span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="shrink-0">
                    <Filter className="h-4 w-4" />
                    <span className="sr-only">Filter</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Filter by Specialty</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("all")}>
                    All Specialties
                    {specialtyFilter === "all" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("cardiology")}>
                    Cardiology
                    {specialtyFilter === "cardiology" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("neurology")}>
                    Neurology
                    {specialtyFilter === "neurology" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("orthopedics")}>
                    Orthopedics
                    {specialtyFilter === "orthopedics" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("pediatrics")}>
                    Pediatrics
                    {specialtyFilter === "pediatrics" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSpecialtyFilter("dermatology")}>
                    Dermatology
                    {specialtyFilter === "dermatology" && <Check className="ml-auto h-4 w-4" />}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => {
                      setSortBy("name")
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }}
                  >
                    Name {sortBy === "name" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSortBy("specialty")
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }}
                  >
                    Specialty {sortBy === "specialty" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setSortBy("date")
                      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
                    }}
                  >
                    Date Added {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={handleOpenAddDialog} className="flex items-center gap-1 shrink-0">
                <UserPlus className="h-4 w-4" /> Add Doctor
              </Button>
            </div>
              
            </div>
          </div>
        </div>
      <div className="space-y-6">
       

        {/* Active filters display */}
        {(searchQuery || specialtyFilter !== "all") && (
          <div className="flex flex-wrap gap-2 items-center">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {searchQuery && (
              <Badge variant="outline" className="flex items-center gap-1">
                Search: {searchQuery}
                <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setSearchQuery("")} />
              </Badge>
            )}
            {specialtyFilter !== "all" && (
              <Badge variant="outline" className="flex items-center gap-1">
                Specialty: {specialtyFilter}
                <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => setSpecialtyFilter("all")} />
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 text-xs"
              onClick={() => {
                setSearchQuery("")
                setSpecialtyFilter("all")
              }}
            >
              Clear all
            </Button>
          </div>
        )}

        <Card className="overflow-hidden border-none shadow-md">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-lg font-semibold">Doctors List</CardTitle>
                <CardDescription>
                  {filteredDoctors.length} {filteredDoctors.length === 1 ? "doctor" : "doctors"} found
                </CardDescription>
              </div>
              <div className="p-2 rounded-lg bg-blue-100 dark:bg-blue-900">
                <Stethoscope className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div>
                        <Skeleton className="h-5 w-40 mb-2" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-9 w-20" />
                  </div>
                ))}
              </div>
            ) : filteredDoctors.length > 0 ? (
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Specialty</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDoctors.map((doctor) => (
                      <TableRow key={doctor.id} className="group">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className={getAvatarColor(doctor.name)}>
                              <AvatarFallback>{getInitials(doctor.name)}</AvatarFallback>
                            </Avatar>
                            <div>
                              <div className="font-medium">{doctor.name}</div>
                              <div className="text-xs text-muted-foreground">
                                Added {formatDate(doctor.creation_date)}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={getSpecialtyColor(doctor.specialty)}>
                            {doctor.specialty}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1">
                              <Phone className="h-3 w-3 text-muted-foreground" />
                              <span className="text-sm">{doctor.phone}</span>
                            </div>
                            {doctor.email && (
                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3 text-muted-foreground" />
                                <span className="text-sm">{doctor.email}</span>
                              </div>
                            )}
                            {doctor.address && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-3 w-3 text-muted-foreground" />
                                <span className="text-sm truncate max-w-[200px]">{doctor.address}</span>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleOpenEditDialog(doctor)}
                                  >
                                    <Edit className="h-4 w-4" />
                                    <span className="sr-only">Edit</span>
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Edit doctor</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => handleOpenDeleteDialog(doctor)}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    <span className="sr-only">Delete</span>
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                  <p>Delete doctor</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No Doctors Found</h3>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  {searchQuery || specialtyFilter !== "all"
                    ? "No doctors match your search criteria. Try adjusting your filters."
                    : "You haven't added any doctors yet. Add your first doctor to get started."}
                </p>
                {!searchQuery && specialtyFilter === "all" ? (
                  <Button onClick={handleOpenAddDialog} className="gap-1">
                    <UserPlus className="h-4 w-4" /> Add Your First Doctor
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("")
                      setSpecialtyFilter("all")
                    }}
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            )}
          </CardContent>
          {filteredDoctors.length > 0 && (
            <CardFooter className="border-t bg-muted/20 px-6 py-3">
              <div className="flex justify-between items-center w-full text-xs text-muted-foreground">
                <div>
                  Showing {filteredDoctors.length} of {doctors.length} doctors
                </div>
                <Button variant="ghost" size="sm" className="h-auto p-0" onClick={handleOpenAddDialog}>
                  <UserPlus className="h-3 w-3 mr-1" /> Add New
                </Button>
              </div>
            </CardFooter>
          )}
        </Card>
      </div>

      {/* Add/Edit Doctor Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {isEditing ? (
                <>
                  <Edit className="h-5 w-5 text-blue-500" />
                  Edit Doctor
                </>
              ) : (
                <>
                  <UserPlus className="h-5 w-5 text-blue-500" />
                  Add New Doctor
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {isEditing
                ? "Update the doctor's information below."
                : "Fill in the details to add a new doctor to your system."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right">
                  Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="specialty" className="text-right">
                  Specialty <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.specialty}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, specialty: value }))}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select specialty" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cardiology">Cardiology</SelectItem>
                    <SelectItem value="neurology">Neurology</SelectItem>
                    <SelectItem value="orthopedics">Orthopedics</SelectItem>
                    <SelectItem value="pediatrics">Pediatrics</SelectItem>
                    <SelectItem value="dermatology">Dermatology</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="phone" className="text-right">
                  Phone <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  className="col-span-3"
                  required
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="email" className="text-right">
                  Email
                </Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>

              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="address" className="text-right">
                  Address
                </Label>
                <Input
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  className="col-span-3"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    {isEditing ? "Updating..." : "Adding..."}
                  </>
                ) : (
                  <>
                    {isEditing ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Update Doctor
                      </>
                    ) : (
                      <>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Add Doctor
                      </>
                    )}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <AlertCircle className="h-5 w-5" />
              Confirm Deletion
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete Dr. {doctorToDelete?.name}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <div className="bg-red-50 dark:bg-red-950/20 p-4 rounded-lg border border-red-100 dark:border-red-900/30 my-2">
            <div className="flex items-center gap-3">
              <Avatar className={doctorToDelete ? getAvatarColor(doctorToDelete.name) : ""}>
                <AvatarFallback>{doctorToDelete ? getInitials(doctorToDelete.name) : ""}</AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{doctorToDelete?.name}</div>
                <div className="text-sm text-muted-foreground">{doctorToDelete?.specialty}</div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}
