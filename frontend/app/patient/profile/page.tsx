"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { PatientLayout } from "@/components/patient-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import {
  User,
  Mail,
  Phone,
  Calendar,
  Droplets,
  Ruler,
  Shield,
  Loader2,
  Edit3,
  Save,
  X,
  UserCircle,
  AlertCircle,
  MapPin,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Progress } from "@/components/ui/progress"
import { ProfilePicture } from "@/components/profile-picture"
import { fetchMyProfile } from "@/utils/api"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

import dynamic from "next/dynamic"

import "leaflet/dist/leaflet.css"

interface UserProfile {
  id: string
  email: string
  first_name: string
  last_name: string
  birth_date: string | null
  gender: string | null
  blood_type: string | null
  height: number | null
  Phone: string | null
  lang: number | null
  lat: number | null
}

// Dynamically import the map components to avoid SSR issues
const MapWithNoSSR = dynamic(() => import("@/components/profile-map"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[300px] bg-slate-100 flex items-center justify-center rounded-xl">
      <Loader2 className="h-8 w-8 text-primary animate-spin" />
    </div>
  ),
})

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [selectedGender, setSelectedGender] = useState<string | null>(null)
  const [selectedBloodType, setSelectedBloodType] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState("personal")
  const [isChangingPassword, setIsChangingPassword] = useState(false)
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })
  const [notificationPreferences, setNotificationPreferences] = useState({
    email: true,
    sms: false,
    appointments: true,
    results: true,
    reminders: true,
    marketing: false,
  })
  const [mapPosition, setMapPosition] = useState<[number, number] | null>(null)

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      try {
        const data = await fetchMyProfile()
        setProfile(data)
        // Initialize select values from profile data
        setSelectedGender(data.gender)
        setSelectedBloodType(data.blood_type)

        // Initialize map position if lat and lang exist
        if (data.lat && data.lang) {
          setMapPosition([data.lat, data.lang])
        } else {
          // Default position (e.g., university location)
          setMapPosition([34.0522, -118.2437])
        }
      } catch (error) {
        showErrorToast({
          title: "Failed to load profile",
          description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
        })
      } finally {
        setIsLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!profile) return

    setIsSaving(true)

    try {
      // Get form values
      const formData = {
        birth_date: (document.getElementById("dob") as HTMLInputElement).value || null,
        gender: selectedGender,
        blood_type: selectedBloodType,
        height: Number((document.getElementById("height") as HTMLInputElement).value) || null,
        Phone: (document.getElementById("phone") as HTMLInputElement).value || null,
        // Include the map position in the form data
        lat: mapPosition ? mapPosition[0] : null,
        lang: mapPosition ? mapPosition[1] : null,
      }

      // Get the auth token from localStorage or your auth context
      const token = localStorage.getItem("authToken") || ""

      const response = await fetch("http://localhost:8000/api/update_profile/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.message || "Failed to update profile")
      }

      const data = await response.json()

      // Update the profile state with the new data
      setProfile({
        ...profile,
        birth_date: data.birth_date,
        gender: data.gender,
        blood_type: data.blood_type,
        height: data.height,
        Phone: data.Phone,
        lat: data.lat,
        lang: data.lang,
      })

      // Update select values
      setSelectedGender(data.gender)
      setSelectedBloodType(data.blood_type)

      setIsEditing(false)
      showSuccessToast({
        title: "Profile Updated",
        description: data.message || "Your profile information has been updated successfully.",
      })
    } catch (error) {
      showErrorToast({
        title: "Profile Update Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleSavePassword = (e: React.FormEvent) => {
    e.preventDefault()

    // Password validation
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showErrorToast({
        title: "Password Mismatch",
        description: "New password and confirmation do not match.",
      })
      return
    }

    if (passwordForm.newPassword.length < 8) {
      showErrorToast({
        title: "Password Too Short",
        description: "Password must be at least 8 characters long.",
      })
      return
    }

    // Simulate API call
    setIsChangingPassword(true)
    setTimeout(() => {
      setIsChangingPassword(false)
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      })
      showSuccessToast({
        title: "Password Updated",
        description: "Your password has been updated successfully.",
      })
    }, 1000)
  }

  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault()

    // Simulate API call
    setTimeout(() => {
      showSuccessToast({
        title: "Notification Preferences Updated",
        description: "Your notification preferences have been updated successfully.",
      })
    }, 500)
  }

  const getProfileCompleteness = () => {
    if (!profile) return 0

    const totalFields = Object.keys(profile).length
    const completedFields = Object.values(profile).filter((val) => val !== null && val !== "").length

    return Math.round((completedFields / totalFields) * 100)
  }

  // Handle map position change
  const handleMapPositionChange = (newPosition: [number, number]) => {
    setMapPosition(newPosition)
  }

  if (isLoading) {
    return (
      <PatientLayout>
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
          <p className="text-lg text-muted-foreground">Loading your profile...</p>
        </div>
      </PatientLayout>
    )
  }

  if (!profile) {
    return (
      <PatientLayout>
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <div className="bg-red-50 p-4 rounded-full mb-4">
            <X className="h-12 w-12 text-red-500" />
          </div>
          <h2 className="text-xl font-bold mb-2">Failed to load profile</h2>
          <p className="text-muted-foreground mb-4">We couldn't load your profile information.</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </PatientLayout>
    )
  }

  return (
    <PatientLayout>
      <div className="container mx-auto py-8">
        <div className="bg-gradient-to-r from-teal-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-teal-900">My Profile</h1>
              <p className="text-teal-700 mt-1">Manage your personal information and preferences</p>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(false)} className="flex items-center gap-2">
                    <X className="h-4 w-4" /> Cancel
                  </Button>
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="flex items-center gap-2 bg-[#2ec4b6] hover:bg-[#2ec4b6]/90"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4" /> Save Changes
                      </>
                    )}
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-[#3d5a80] hover:bg-[#3d5a80]/90"
                >
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Profile Overview */}
          <div className="lg:col-span-4 space-y-6">
            <Card>
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <ProfilePicture
                    userId={profile.id}
                    firstName={profile.first_name}
                    lastName={profile.last_name}
                    editable={true}
                    size="lg"
                  />
                </div>
                <h2 className="text-2xl font-bold">{`${profile.first_name} ${profile.last_name}`}</h2>
                <p className="text-muted-foreground">{profile.email}</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-[#3d5a80]" />
                  Location
                </CardTitle>
                {isEditing && <CardDescription>Click on the map to set your location</CardDescription>}
              </CardHeader>

              <CardContent>
                <div className="space-y-2">
                  {mapPosition ? (
                    <div className="relative w-full h-[300px] rounded-xl overflow-hidden">
                      <MapWithNoSSR
                        position={mapPosition}
                        editable={isEditing}
                        onPositionChange={handleMapPositionChange}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Location not available.</p>
                  )}

                  {isEditing && (
                    <div className="mt-2 text-sm text-[#3d5a80]">
                      <p className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {mapPosition
                          ? `Latitude: ${mapPosition[0].toFixed(6)}, Longitude: ${mapPosition[1].toFixed(6)}`
                          : "No location set"}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>

              <CardFooter className="border-t pt-4 flex justify-between">
                <span className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</span>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-[#3d5a80]" />
                  Profile Completeness
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span className="font-medium">{getProfileCompleteness()}%</span>
                  </div>
                  <Progress value={getProfileCompleteness()} className="h-2" />
                  <p className="text-sm text-muted-foreground mt-2">
                    Complete your profile to get the most out of our services.
                  </p>
                </div>
              </CardContent>
              <CardFooter className="border-t pt-4 flex justify-between">
                <span className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</span>
                {getProfileCompleteness() < 100}
              </CardFooter>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-8">
            <Tabs defaultValue="personal" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="personal" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Personal Information</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <UserCircle className="h-5 w-5 text-[#3d5a80]" />
                      Basic Information
                    </CardTitle>
                    <CardDescription>Your personal contact information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="first-name">First Name</Label>
                          <div className="flex">
                            <div className="flex items-center px-3 border rounded-l-md bg-muted">
                              <User className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <Input
                              id="first-name"
                              defaultValue={profile.first_name}
                              className="rounded-l-none"
                              readOnly={!isEditing}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="last-name">Last Name</Label>
                          <div className="flex">
                            <div className="flex items-center px-3 border rounded-l-md bg-muted">
                              <User className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <Input
                              id="last-name"
                              defaultValue={profile.last_name}
                              className="rounded-l-none"
                              readOnly={!isEditing}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <div className="flex">
                            <div className="flex items-center px-3 border rounded-l-md bg-muted">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <Input
                              id="email"
                              type="email"
                              defaultValue={profile.email}
                              className="rounded-l-none"
                              readOnly={true} // Email should not be editable
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <div className="flex">
                            <div className="flex items-center px-3 border rounded-l-md bg-muted">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <Input
                              id="phone"
                              defaultValue={profile.Phone || ""}
                              className="rounded-l-none"
                              readOnly={!isEditing}
                            />
                          </div>
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Droplets className="h-5 w-5 text-[#3d5a80]" />
                      Medical Information
                    </CardTitle>
                    <CardDescription>Your health-related information</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form className="space-y-6">
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="dob" className="flex items-center gap-1">
                            <Calendar className="h-4 w-4 text-[#3d5a80]" />
                            Date of Birth
                          </Label>
                          <Input id="dob" type="date" defaultValue={profile.birth_date || ""} readOnly={!isEditing} />
                          {!profile.birth_date && !isEditing && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <AlertCircle className="h-3 w-3" /> Not specified
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="gender" className="flex items-center gap-1">
                            <User className="h-4 w-4 text-[#3d5a80]" />
                            Gender
                          </Label>
                          {isEditing ? (
                            <Select
                              defaultValue={profile.gender || ""}
                              onValueChange={(value) => setSelectedGender(value)}
                            >
                              <SelectTrigger id="gender">
                                <SelectValue placeholder="Select gender" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="M">Male</SelectItem>
                                <SelectItem value="F">Female</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <>
                              <Input
                                id="gender"
                                value={
                                  profile.gender
                                    ? profile.gender === "M"
                                      ? "Male"
                                      : profile.gender === "F"
                                        ? "Female"
                                        : profile.gender === "O"
                                          ? "Other"
                                          : "Prefer not to say"
                                    : "Not specified"
                                }
                                readOnly
                              />
                              {!profile.gender && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                  <AlertCircle className="h-3 w-3" /> Not specified
                                </p>
                              )}
                            </>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="blood-type" className="flex items-center gap-1">
                            <Droplets className="h-4 w-4 text-[#3d5a80]" />
                            Blood Type
                          </Label>
                          {isEditing ? (
                            <Select
                              defaultValue={profile.blood_type || ""}
                              onValueChange={(value) => setSelectedBloodType(value)}
                            >
                              <SelectTrigger id="blood-type">
                                <SelectValue placeholder="Select blood type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="A+">A+</SelectItem>
                                <SelectItem value="A-">A-</SelectItem>
                                <SelectItem value="B+">B+</SelectItem>
                                <SelectItem value="B-">B-</SelectItem>
                                <SelectItem value="AB+">AB+</SelectItem>
                                <SelectItem value="AB-">AB-</SelectItem>
                                <SelectItem value="O+">O+</SelectItem>
                                <SelectItem value="O-">O-</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <>
                              <Input id="blood-type" value={profile.blood_type || "Not specified"} readOnly />
                              {!profile.blood_type && (
                                <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                                  <AlertCircle className="h-3 w-3" /> Not specified
                                </p>
                              )}
                            </>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="height" className="flex items-center gap-1">
                            <Ruler className="h-4 w-4 text-[#3d5a80]" />
                            Height (cm)
                          </Label>
                          <Input id="height" type="number" defaultValue={profile.height || ""} readOnly={!isEditing} />
                          {!profile.height && !isEditing && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                              <AlertCircle className="h-3 w-3" /> Not specified
                            </p>
                          )}
                        </div>
                      </div>
                    </form>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </PatientLayout>
  )
}
