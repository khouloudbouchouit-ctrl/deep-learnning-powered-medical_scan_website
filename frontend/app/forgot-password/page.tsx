"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, KeyRound, ArrowRight, ArrowLeft } from "lucide-react";
import { showErrorToast, showSuccessToast } from "@/lib/toast";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8000/api/reset_password/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();

      if (data.error) {
        showErrorToast({ title: "Request failed", description: data.error });
      } else {
        setIsSubmitted(true);
        showSuccessToast({
          title: "Reset email sent",
          description:
            data.message ||
            "Please check your email for password reset instructions",
        });

        sessionStorage.setItem("resetEmail", email);
        router.push("/reset-password");
      }
    } catch (error) {
      showErrorToast({
        title: "Request failed",
        description: "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 flex flex-col items-center justify-center p-4">
      <Link
        href="/"
        className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center gap-2 font-bold transition-transform hover:scale-105"
      >
        <span className="text-teal-600">MediScanAI</span>
      </Link>

      <div className="w-full max-w-md">
        <Card className="border-none shadow-lg">
          <CardHeader className="space-y-1 pb-2">
            <div className="mx-auto bg-teal-100 p-2 rounded-full w-12 h-12 flex items-center justify-center mb-2">
              <KeyRound className="h-6 w-6 text-teal-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-center">
              Forgot password
            </CardTitle>
            <CardDescription className="text-center">
              We'll send you a reset code to your email
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {!isSubmitted ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white transition-all duration-200"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      Send Reset Code
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="bg-teal-50 border border-teal-100 rounded-lg p-4 text-sm text-teal-800">
                  <p className="flex items-start">
                    <span className="mr-2">✓</span>
                    <span>
                      We've sent a password reset code to{" "}
                      <span className="font-medium">{email}</span>. Please check
                      your email and follow the instructions.
                    </span>
                  </p>
                </div>
                <Button
                  className="w-full h-11 bg-teal-600 hover:bg-teal-700 text-white transition-all duration-200"
                  onClick={() => router.push("/reset-password")}
                >
                  Continue to Reset Password
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
          <CardFooter className="flex flex-col space-y-4 pt-0">
            <div className="text-center text-sm text-muted-foreground">
              <Link
                href="/login"
                className="inline-flex items-center text-teal-600 hover:text-teal-700 hover:underline transition-colors font-medium"
              >
                <ArrowLeft className="mr-1 h-3 w-3" />
                Back to login
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
