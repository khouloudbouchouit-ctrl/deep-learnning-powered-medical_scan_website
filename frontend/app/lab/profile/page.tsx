"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import { User, Mail, Phone, MapPin, Building, Shield, Loader2, Edit3, Save, X, UserCircle } from "lucide-react"
import { ProfilePicture } from "@/components/profile-picture"
import { fetchMyProfile } from "@/utils/api"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"

interface LabProfile {
  id: string
  email: string
  first_name: string
  last_name: string
  lab_name?: string
  address?: string
  phone?: string
}

export default function LabProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [profile, setProfile] = useState<LabProfile | null>(null)
  const [activeTab, setActiveTab] = useState("info")

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true)
      try {
        const data = await fetchMyProfile()
        setProfile(data)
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
    setIsSaving(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      setIsEditing(false)
      showSuccessToast({
        title: "Profile Updated",
        description: "Your profile information has been updated successfully.",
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

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
          <p className="text-lg text-muted-foreground">Loading your profile...</p>
        </div>
      </AdminLayout>
    )
  }

  if (!profile) {
    return (
      <AdminLayout>
        <div className="flex flex-col items-center justify-center h-[70vh]">
          <div className="bg-red-50 p-4 rounded-full mb-4">
            <X className="h-12 w-12 text-red-500" />
          </div>
          <h2 className="text-xl font-bold mb-2">Failed to load profile</h2>
          <p className="text-muted-foreground mb-4">We couldn't load your profile information.</p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">Lab Profile</h1>
              <p className="text-blue-700 mt-1">Manage your laboratory account settings and preferences</p>
            </div>
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={() => setIsEditing(false)} className="flex items-center gap-2">
                    <X className="h-4 w-4" /> Cancel
                  </Button>
                  <Button onClick={handleSaveProfile} disabled={isSaving} className="flex items-center gap-2">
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
                <Button onClick={() => setIsEditing(true)} className="flex items-center gap-2">
                  <Edit3 className="h-4 w-4" /> Edit Profile
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Profile Sidebar */}
          <div className="md:col-span-1">
            <Card className="border-gray-200 shadow-sm sticky top-6">
              <CardContent className="pt-6 flex flex-col items-center text-center">
                <div className="relative">
                  <ProfilePicture
                    userId={profile.id}
                    firstName={profile.first_name}
                    lastName={profile.last_name}
                    editable={true}
                    size="lg"
                  />
                </div>
                <h2 className="text-xl font-bold mt-4">
                  {profile.lab_name || `${profile.first_name} ${profile.last_name}`}
                </h2>
                <p className="text-sm text-muted-foreground">{profile.email}</p>

                <Separator className="my-6" />

                <div className="w-full">
                  <nav className="space-y-1 w-full">
                    <Button
                      variant={activeTab === "info" ? "default" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => setActiveTab("info")}
                    >
                      <UserCircle className="h-4 w-4 mr-2" />
                      Laboratory Information
                    </Button>
                  </nav>
                </div>

                <Separator className="my-6" />

                <div className="bg-blue-50 rounded-lg p-4 w-full text-left">
                  <div className="flex items-start gap-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <Shield className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium text-blue-800">Profile Completeness</h3>
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2 mb-1">
                        <div
                          className="bg-blue-600 h-2.5 rounded-full"
                          style={{
                            width: `${
                              (Object.values(profile).filter((val) => val !== null && val !== "").length /
                              Object.keys(profile).length * 100
  )}%`,
                          }}
                        ></div>
                      </div>
                      <p className="text-xs text-blue-700">
                        Complete your profile to get the most out of our services.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="md:col-span-3">
            {/* Laboratory Information Tab */}
            {activeTab === "info" && (
              <Card className="border-gray-200 shadow-sm">
                <CardHeader className="border-b bg-gray-50">
                  <div className="flex items-center gap-2">
                    <Building className="h-5 w-5 text-blue-600" />
                    <CardTitle>Laboratory Information</CardTitle>
                  </div>
                  <CardDescription>Manage your laboratory details and contact information</CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleSaveProfile}>
                    <div className="space-y-6">
                      <div className="bg-blue-50 p-4 rounded-lg mb-6">
                        <h3 className="font-medium text-blue-800 mb-2">Basic Information</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="lab-name" className="flex items-center gap-1">
                              <Building className="h-4 w-4 text-blue-600" />
                              Laboratory Name
                            </Label>
                            <div className="flex">
                              <div className="flex items-center px-3 border rounded-l-md bg-muted">
                                <Building className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <Input
                                id="lab-name"
                                defaultValue={profile.lab_name || "MedScanAI"}
                                className="rounded-l-none"
                                readOnly={!isEditing}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="email" className="flex items-center gap-1">
                              <Mail className="h-4 w-4 text-blue-600" />
                              Email
                            </Label>
                            <div className="flex">
                              <div className="flex items-center px-3 border rounded-l-md bg-muted">
                                <Mail className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <Input
                                id="email"
                                type="email"
                                defaultValue={profile.email}
                                className="rounded-l-none"
                                readOnly={true}
                              />
                            </div>
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="first-name" className="flex items-center gap-1">
                              <User className="h-4 w-4 text-blue-600" />
                              Admin First Name
                            </Label>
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
                            <Label htmlFor="last-name" className="flex items-center gap-1">
                              <User className="h-4 w-4 text-blue-600" />
                              Admin Last Name
                            </Label>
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
                        </div>
                      </div>

                      <div className="bg-indigo-50 p-4 rounded-lg">
                        <h3 className="font-medium text-indigo-800 mb-2">Contact Information</h3>
                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="space-y-2">
                            <Label htmlFor="phone" className="flex items-center gap-1">
                              <Phone className="h-4 w-4 text-indigo-600" />
                              Phone Number
                            </Label>
                            <div className="flex">
                              <div className="flex items-center px-3 border rounded-l-md bg-muted">
                                <Phone className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <Input
                                id="phone"
                                defaultValue={profile.phone || ""}
                                className="rounded-l-none"
                                readOnly={!isEditing}
                              />
                            </div>
                          </div>

                          <div className="space-y-2 md:col-span-2">
                            <Label htmlFor="address" className="flex items-center gap-1">
                              <MapPin className="h-4 w-4 text-indigo-600" />
                              Laboratory Address
                            </Label>
                            <div className="flex">
                              <div className="flex items-center px-3 border rounded-l-md bg-muted">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                              </div>
                              <Input
                                id="address"
                                defaultValue={profile.address || ""}
                                className="rounded-l-none"
                                readOnly={!isEditing}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}