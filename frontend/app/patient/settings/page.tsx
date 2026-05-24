"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { PatientLayout } from "@/components/patient-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import {
  Shield,
  Mail,
  Bell,
  Lock,
  LogOut,
  Loader2,
  Save,
  AlertTriangle,
  CheckCircle,
  User,
  Calendar,
  FileText,
  MessageSquare,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/utils/auth-context";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Blood type options
const BLOOD_TYPES = [
  { value: "A+", label: "A+" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B-", label: "B-" },
  { value: "AB+", label: "AB+" },
  { value: "AB-", label: "AB-" },
  { value: "O+", label: "O+" },
  { value: "O-", label: "O-" },
];

// Gender options
const GENDERS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

export default function SettingsPage() {
  // Password change state
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Email change state
  const [email, setEmail] = useState("user@example.com");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  // Profile update state
  const [profileForm, setProfileForm] = useState({
    birthDate: "",
    gender: "",
    bloodType: "",
    height: "",
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const { logout } = useAuth();
  const [notificationPreferences, setNotificationPreferences] = useState({
    email_notification: true,
    appointments_notification: true,
    results_notification: true,
    marketing_email: false,
  });
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(true);
  const [isSavingNotifications, setIsSavingNotifications] = useState(false);
  const [activeTab, setActiveTab] = useState("account");

  // Password strength indicator
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    label: "Weak",
    color: "bg-red-500",
  });

  // Load user data on component mount
  useEffect(() => {
    // In a real app, you would fetch the user's data here
    // For now, we'll just set some default values
    setEmail("user@example.com");
    setProfileForm({
      birthDate: "1990-01-01",
      gender: "prefer_not_to_say",
      bloodType: "O+",
      height: "175",
    });
  }, []);

  // Handle password form changes
  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setPasswordForm((prev) => ({
      ...prev,
      [id === "current-password"
        ? "oldPassword"
        : id === "new-password"
          ? "newPassword"
          : "confirmPassword"]: value,
    }));

    // Update password strength if changing new password
    if (id === "new-password") {
      updatePasswordStrength(value);
    }
  };

  const updatePasswordStrength = (password: string) => {
    // Simple password strength calculation
    let score = 0;

    if (password.length >= 8) score += 1;
    if (password.match(/[A-Z]/)) score += 1;
    if (password.match(/[0-9]/)) score += 1;
    if (password.match(/[^A-Za-z0-9]/)) score += 1;

    let label = "Weak";
    let color = "bg-red-500";

    if (score === 4) {
      label = "Strong";
      color = "bg-green-500";
    } else if (score >= 2) {
      label = "Medium";
      color = "bg-yellow-500";
    }

    setPasswordStrength({ score, label, color });
  };

  useEffect(() => {
    const fetchNotificationPreferences = async () => {
      setIsLoadingNotifications(true);
      try {
        // Get the auth token from localStorage or your auth context
        const token = localStorage.getItem("authToken") || "";

        const response = await fetch("http://localhost:8000/api/settings/", {
          method: "GET",
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch notification preferences");
        }

        const data = await response.json();
        setNotificationPreferences({
          email_notification: data.email_notification,
          appointments_notification: data.appointments_notification,
          results_notification: data.results_notification,
          marketing_email: data.marketing_email,
        });
      } catch (error) {
        console.error("Error fetching notification preferences:", error);
        showErrorToast({
          title: "Failed to Load Preferences",
          description:
            "Could not load your notification preferences. Please try again later.",
        });
      } finally {
        setIsLoadingNotifications(false);
      }
    };

    fetchNotificationPreferences();
  }, []);

  // Handle email change
  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
  };

  // Handle profile form changes
  const handleNotificationChange = (
    key: keyof typeof notificationPreferences
  ) => {
    setNotificationPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // Handle select changes for profile
  const handleSelectChange = (value: string, field: string) => {
    setProfileForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle password form submission
  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate password form
    if (!passwordForm.oldPassword) {
      showErrorToast({
        title: "Validation Error",
        description: "Current password is required",
      });
      return;
    }

    if (!passwordForm.newPassword) {
      showErrorToast({
        title: "Validation Error",
        description: "New password is required",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      showErrorToast({
        title: "Validation Error",
        description: "Passwords do not match",
      });
      return;
    }

    setIsChangingPassword(true);

    try {
      // Get the auth token from localStorage or your auth context
      const token = localStorage.getItem("authToken") || "";

      const response = await fetch(
        "http://localhost:8000/api/change_password/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            old_password: passwordForm.oldPassword,
            new_password: passwordForm.newPassword,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update password");
      }

      const data = await response.json();

      // Reset form
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      showSuccessToast({
        title: "Password Updated",
        description:
          data.message || "Your password has been updated successfully.",
      });
    } catch (error) {
      showErrorToast({
        title: "Password Update Failed",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsChangingPassword(false);
    }
    logout(); // Logout after password change
  };

  // Handle email form submission
  const handleSaveEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      showErrorToast({
        title: "Validation Error",
        description: "Please enter a valid email address",
      });
      return;
    }

    setIsChangingEmail(true);

    try {
      // Get the auth token from localStorage or your auth context
      const token = localStorage.getItem("authToken") || "";

      const response = await fetch("http://localhost:8000/api/change_email/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to update email");
      }

      const data = await response.json();

      showSuccessToast({
        title: "Email Updated",
        description:
          data.message || "Your email has been updated successfully.",
      });
    } catch (error) {
      showErrorToast({
        title: "Email Update Failed",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsChangingEmail(false);
    }

    logout(); // Logout after email change
  };

  // Handle profile form submission
  const handleSaveNotifications = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingNotifications(true);

    try {
      // Get the auth token from localStorage or your auth context
      const token = localStorage.getItem("authToken") || "";

      const response = await fetch("http://localhost:8000/api/settings/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(notificationPreferences),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          errorData.message || "Failed to update notification preferences"
        );
      }

      const data = await response.json();

      showSuccessToast({
        title: "Notification Preferences Updated",
        description:
          data.message ||
          "Your notification preferences have been updated successfully.",
      });
    } catch (error) {
      showErrorToast({
        title: "Failed to Update Preferences",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred",
      });
    } finally {
      setIsSavingNotifications(false);
    }
  };

  return (
    <PatientLayout>
      <div className="container max-w-6xl mx-auto py-8">
        {/* Header Section */}

        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 mb-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-blue-900">
                Account Settings
              </h1>
              <p className="text-blue-700 mt-1">
                Manage your account settings and preferences
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={logout}
                className="flex items-center gap-2"
              >
                <LogOut className="h-4 w-4" /> Sign Out
              </Button>
            </div>
          </div>
        </div>

        <Tabs
          defaultValue="account"
          value={activeTab}
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid grid-cols-3 mb-8">
            <TabsTrigger value="account" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">Account</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              <span className="hidden sm:inline">Security</span>
            </TabsTrigger>
            <TabsTrigger
              value="notifications"
              className="flex items-center gap-2"
            >
              <Bell className="h-4 w-4" />
              <span className="hidden sm:inline">Notifications</span>
            </TabsTrigger>
          </TabsList>

          {/* Account Tab */}
          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" />
                  <CardTitle>Contact Information</CardTitle>
                </div>
                <CardDescription>
                  Update your contact information for notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSaveEmail} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <div className="flex">
                        <div className="flex items-center px-3 border rounded-l-md bg-muted">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={handleEmailChange}
                          className="rounded-l-none"
                        />
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        This email will be used for account notifications and
                        login.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={isChangingEmail}
                      className="flex items-center gap-2"
                    >
                      {isChangingEmail ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />{" "}
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" /> Update Email
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <CardTitle>Security</CardTitle>
                </div>
                <CardDescription>
                  Manage your password and security settings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSavePassword} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="current-password">Current Password</Label>
                      <div className="flex">
                        <div className="flex items-center px-3 border rounded-l-md bg-muted">
                          <Lock className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <Input
                          id="current-password"
                          type="password"
                          value={passwordForm.oldPassword}
                          onChange={handlePasswordChange}
                          className="rounded-l-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-password">New Password</Label>
                      <Input
                        id="new-password"
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={handlePasswordChange}
                      />
                      {passwordForm.newPassword && (
                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm">Password strength:</span>
                            <span
                              className={`text-sm font-medium ${
                                passwordStrength.label === "Strong"
                                  ? "text-green-600"
                                  : passwordStrength.label === "Medium"
                                    ? "text-yellow-600"
                                    : "text-red-600"
                              }`}
                            >
                              {passwordStrength.label}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${passwordStrength.color}`}
                              style={{
                                width: `${(passwordStrength.score / 4) * 100}%`,
                              }}
                            ></div>
                          </div>
                          <div className="mt-2 text-xs text-muted-foreground">
                            <p>For a strong password, include:</p>
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1 mt-1">
                              <li
                                className={`flex items-center gap-1 ${passwordForm.newPassword.length >= 8 ? "text-green-600" : ""}`}
                              >
                                {passwordForm.newPassword.length >= 8 ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <AlertTriangle className="h-3 w-3" />
                                )}
                                At least 8 characters
                              </li>
                              <li
                                className={`flex items-center gap-1 ${passwordForm.newPassword.match(/[A-Z]/) ? "text-green-600" : ""}`}
                              >
                                {passwordForm.newPassword.match(/[A-Z]/) ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <AlertTriangle className="h-3 w-3" />
                                )}
                                Uppercase letters
                              </li>
                              <li
                                className={`flex items-center gap-1 ${passwordForm.newPassword.match(/[0-9]/) ? "text-green-600" : ""}`}
                              >
                                {passwordForm.newPassword.match(/[0-9]/) ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <AlertTriangle className="h-3 w-3" />
                                )}
                                Numbers
                              </li>
                              <li
                                className={`flex items-center gap-1 ${passwordForm.newPassword.match(/[^A-Za-z0-9]/) ? "text-green-600" : ""}`}
                              >
                                {passwordForm.newPassword.match(
                                  /[^A-Za-z0-9]/
                                ) ? (
                                  <CheckCircle className="h-3 w-3" />
                                ) : (
                                  <AlertTriangle className="h-3 w-3" />
                                )}
                                Special characters
                              </li>
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirm-password">
                        Confirm New Password
                      </Label>
                      <Input
                        id="confirm-password"
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={handlePasswordChange}
                      />
                      {passwordForm.newPassword &&
                        passwordForm.confirmPassword && (
                          <div className="mt-1 flex items-center gap-1 text-sm">
                            {passwordForm.newPassword ===
                            passwordForm.confirmPassword ? (
                              <>
                                <CheckCircle className="h-4 w-4 text-green-500" />
                                <span className="text-green-600">
                                  Passwords match
                                </span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="h-4 w-4 text-red-500" />
                                <span className="text-red-600">
                                  Passwords don't match
                                </span>
                              </>
                            )}
                          </div>
                        )}
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button
                      type="submit"
                      disabled={isChangingPassword}
                      className="flex items-center gap-2"
                    >
                      {isChangingPassword ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />{" "}
                          Updating...
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" /> Update Password
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <CardTitle>Notification Preferences</CardTitle>
                </div>
                <CardDescription>
                  Manage how you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingNotifications ? (
                  <div className="flex justify-center py-8">
                    <div className="flex flex-col items-center">
                      <Loader2 className="h-8 w-8 text-primary animate-spin mb-2" />
                      <p className="text-muted-foreground">
                        Loading your preferences...
                      </p>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSaveNotifications}
                    className="space-y-6"
                  >
                    <div className="space-y-6">
                      <div className="bg-primary/5 p-4 rounded-lg">
                        <h3 className="font-medium text-primary mb-4">
                          Communication Channels
                        </h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label
                                htmlFor="email-notifications"
                                className="text-base flex items-center gap-2"
                              >
                                <Mail className="h-4 w-4 text-primary" />
                                Email Notifications
                              </Label>
                              <p className="text-sm text-muted-foreground">
                                Receive notifications via email
                              </p>
                            </div>
                            <Switch
                              id="email-notifications"
                              checked={
                                notificationPreferences.email_notification
                              }
                              onCheckedChange={() =>
                                handleNotificationChange("email_notification")
                              }
                            />
                          </div>
                        </div>
                      </div>

                      <div className="bg-primary/5 p-4 rounded-lg">
                        <h3 className="font-medium text-primary mb-4">
                          Notification Types
                        </h3>
                        <div className="space-y-4">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label
                                htmlFor="appointment-reminders"
                                className="text-base flex items-center gap-2"
                              >
                                <Calendar className="h-4 w-4 text-primary" />
                                Appointment Reminders
                              </Label>
                              <p className="text-sm text-muted-foreground">
                                Receive reminders for upcoming appointments
                              </p>
                            </div>
                            <Switch
                              id="appointment-reminders"
                              checked={
                                notificationPreferences.appointments_notification
                              }
                              onCheckedChange={() =>
                                handleNotificationChange(
                                  "appointments_notification"
                                )
                              }
                            />
                          </div>

                          <Separator className="my-2" />

                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label
                                htmlFor="result-notifications"
                                className="text-base flex items-center gap-2"
                              >
                                <FileText className="h-4 w-4 text-primary" />
                                Test Result Notifications
                              </Label>
                              <p className="text-sm text-muted-foreground">
                                Receive notifications when new test results are
                                available
                              </p>
                            </div>
                            <Switch
                              id="result-notifications"
                              checked={
                                notificationPreferences.results_notification
                              }
                              onCheckedChange={() =>
                                handleNotificationChange("results_notification")
                              }
                            />
                          </div>

                          <Separator className="my-2" />

                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label
                                htmlFor="marketing-notifications"
                                className="text-base flex items-center gap-2"
                              >
                                <MessageSquare className="h-4 w-4 text-primary" />
                                Marketing Communications
                              </Label>
                              <p className="text-sm text-muted-foreground">
                                Receive updates about new features and
                                promotions
                              </p>
                            </div>
                            <Switch
                              id="marketing-notifications"
                              checked={notificationPreferences.marketing_email}
                              onCheckedChange={() =>
                                handleNotificationChange("marketing_email")
                              }
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        disabled={isSavingNotifications}
                        className="flex items-center gap-2"
                      >
                        {isSavingNotifications ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />{" "}
                            Saving...
                          </>
                        ) : (
                          <>
                            <Save className="h-4 w-4" /> Save Preferences
                          </>
                        )}
                      </Button>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </PatientLayout>
  );
}
