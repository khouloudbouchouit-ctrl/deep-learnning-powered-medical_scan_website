"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { showSuccessToast, showErrorToast } from "@/lib/toast"
import { Loader2, Mail, ArrowRight, CheckCircle, ChevronLeft } from "lucide-react"
import { verifySignup, resendVerificationCode } from "@/utils/api"

export default function VerifyPage() {
  const router = useRouter()

  const [email, setEmail] = useState<string>("")
  const [verificationCode, setVerificationCode] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [countdown, setCountdown] = useState(0)

  useEffect(() => {
    const storedEmail = sessionStorage.getItem("verificationEmail")
    if (!storedEmail) {
      router.push("/signup")
      return
    }
    setEmail(storedEmail)
  }, [router])

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [countdown])

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const data = await verifySignup(email, verificationCode)

      showSuccessToast({
        title: "Account verified",
        description: data.message || "Your account has been verified successfully",
      })

      sessionStorage.removeItem("verificationEmail")
      router.push("/login")
    } catch (error) {
      showErrorToast({
        title: "Verification failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendCode = async () => {
    setIsResending(true)

    try {
      const data = await resendVerificationCode(email)

      showSuccessToast({
        title: "Code resent",
        description: data.message || "A new verification code has been sent to your email",
      })

      setCountdown(60)
    } catch (error) {
      showErrorToast({
        title: "Failed to resend code",
        description: error instanceof Error ? error.message : "An unexpected error occurred. Please try again.",
      })
    } finally {
      setIsResending(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-b from-primary/5 to-primary/10">
      <div className="absolute left-4 top-4 md:left-8 md:top-8">
        <Link href="/login" className="flex items-center gap-2 transition-colors hover:text-primary">
          <ChevronLeft className="h-4 w-4" />
          <span>Back to login</span>
        </Link>
      </div>

      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="inline-block p-2 rounded-full bg-primary/10 mb-3">
            <CheckCircle className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Verify your email</h1>
          <p className="text-muted-foreground mt-2">Enter the verification code sent to {email || "your email"}</p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verification-code">Verification Code</Label>
                <Input
                  id="verification-code"
                  placeholder="Enter 6-digit code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  Please check your inbox and spam folder for the verification code
                </p>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Email
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <Button
                variant="ghost"
                onClick={handleResendCode}
                disabled={isResending || countdown > 0}
                className="text-sm text-primary hover:text-primary/80"
              >
                {isResending ? (
                  <>
                    <Loader2 className="mr-2 h-3 w-3 animate-spin" />
                    Resending...
                  </>
                ) : countdown > 0 ? (
                  `Resend code in ${countdown}s`
                ) : (
                  <>
                    <Mail className="mr-2 h-3 w-3" />
                    Resend verification code
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
