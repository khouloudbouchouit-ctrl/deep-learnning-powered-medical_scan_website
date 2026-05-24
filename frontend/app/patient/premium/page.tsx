"use client";
import Image from "next/image";
import { useState } from "react";
import { PatientLayout } from "@/components/patient-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs } from "@/components/ui/tabs";
import {
  Check,
  FileText,
  Calendar,
  Loader2,
  CheckCircle,
  X,
  CreditCard,
  Zap,
  Star,
  HelpCircle,
  ArrowRight,
  Sparkles,
  User,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/utils/auth-context";
import { showSuccessToast, showErrorToast } from "@/lib/toast";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";

export default function PremiumPage() {
  const { isPremium, checkAuth } = useAuth();
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">(
    "monthly"
  );

  const handleClick = () => {
    showSuccessToast({
      title: "Upgrade successful",
      description: "You have successfully upgraded to Premium!",
    });
  };

  const handleUpgrade = async () => {
    // For demo purposes
    showSuccessToast({
      title: "Upgrade successful",
      description: "You have successfully upgraded to Premium!",
    });

    console.log("Upgrade to premium clicked");
    setIsUpgrading(true);
    try {
      const response = await fetch(
        "http://localhost:8000/api/upgrade_premuim/",
        {
          method: "POST",
          headers: {
            Authorization: `Token ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upgrade to premium");
      }

      const data = await response.json();

      showSuccessToast({
        title: "Upgrade successful",
        description:
          data.message || "You have successfully upgraded to Premium!",
      });

      // Refresh auth state to update premium status
      await checkAuth();
    } catch (error) {
      showErrorToast({
        title: "Upgrade failed",
        description:
          error instanceof Error
            ? error.message
            : "An unexpected error occurred. Please try again.",
      });
    } finally {
      setIsUpgrading(false);
    }
  };

  const faqs = [
    {
      question: "Can I cancel my subscription anytime?",
      answer:
        "Yes, you can cancel your subscription at any time. Your premium features will remain active until the end of your billing period.",
    },
    {
      question: "Is my health data secure?",
      answer:
        "Yes, we take data security seriously. All your health data is encrypted and stored securely. We comply with all relevant healthcare privacy regulations.",
    },
    {
      question: "How do I get support if I have questions?",
      answer:
        "Our support team is available 24/7. You can reach us through the Help section in your account or email us at support@healthapp.com.",
    },
    {
      question: "Can I share my premium account with family members?",
      answer:
        "Currently, premium accounts are for individual use only. We're working on family plans that will be available soon.",
    },
    {
      question: "Will I be notified before my subscription renews?",
      answer:
        "Yes, we'll send you an email reminder 3 days before your subscription renews.",
    },
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Health Enthusiast",
      content:
        "The premium features have completely changed how I track my health. The AI insights are incredibly helpful!",
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      name: "Michael Chen",
      role: "Fitness Trainer",
      content:
        "I recommend this premium plan to all my clients. The historical tracking helps them see their progress over time.",
      avatar: "/placeholder.svg?height=40&width=40",
    },
    {
      name: "Emily Rodriguez",
      role: "Busy Professional",
      content:
        "Priority booking has saved me so much time. Worth every penny for the convenience alone.",
      avatar: "/placeholder.svg?height=40&width=40",
    },
  ];

  return (
    <PatientLayout>
      <div className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="relative mb-16">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/10 rounded-3xl -z-10"></div>
          <div className="grid lg:grid-cols-2 gap-8 items-center p-8 lg:p-12 rounded-3xl overflow-hidden">
            <div className="space-y-6">
              {isPremium ? (
                <Badge className="bg-green-100 text-green-800 hover:bg-green-200 px-3 py-1">
                  <CheckCircle className="mr-1 h-4 w-4" />
                  Active Premium Member
                </Badge>
              ) : (
                <Badge className="bg-primary/10 text-primary hover:bg-primary/20 px-3 py-1">
                  <Sparkles className="mr-1 h-4 w-4" />
                  Upgrade Available
                </Badge>
              )}
              <h1 className="text-4xl font-bold tracking-tight lg:text-5xl">
                {isPremium
                  ? "You're enjoying Premium benefits"
                  : "Elevate Your Health Journey"}
              </h1>
              <p className="text-lg text-muted-foreground">
                {isPremium
                  ? "Thank you for being a premium member. Enjoy advanced features and personalized insights."
                  : "Unlock advanced AI analysis, priority booking, and personalized health insights with our Premium plan."}
              </p>
              {!isPremium && (
                <Button
                  size="lg"
                  onClick={handleUpgrade}
                  disabled={isUpgrading}
                  className="mt-4"
                >
                  {isUpgrading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Upgrading...
                    </>
                  ) : (
                    <>
                      Get Premium
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              )}
            </div>
            <div className="relative hidden lg:block">
              <Image
                src="/bg.png"
                alt="Description of image"
                width={600}
                height={400}
              />
              <div className="absolute -bottom-6 -left-6 bg-white rounded-lg shadow-lg p-4 max-w-xs">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-primary/10 p-2 rounded-full">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <p className="font-medium">AI Health Insights</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your cholesterol levels have improved by 15% since your last
                  test.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">
              Simple, Transparent Pricing
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Choose the plan that works best for you and your health goals
            </p>

            <div className="flex justify-center mt-8">
              <Tabs defaultValue={billingPeriod} className="w-[400px]">
                <TabsList className="grid grid-cols-2 w-full">
                  <TabsTrigger
                    value="monthly"
                    onClick={() => setBillingPeriod("monthly")}
                    className={
                      billingPeriod === "monthly" ? "data-[state=active]" : ""
                    }
                  >
                    Monthly
                  </TabsTrigger>
                  <TabsTrigger
                    value="yearly"
                    onClick={() => setBillingPeriod("yearly")}
                    className={
                      billingPeriod === "yearly" ? "data-[state=active]" : ""
                    }
                  >
                    Yearly
                    <Badge className="ml-2 bg-green-100 text-green-800 hover:bg-green-100">
                      -20%
                    </Badge>
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Basic Plan */}
            <Card className="border shadow-sm hover:shadow-md transition-all">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Basic</CardTitle>
                    <CardDescription>Essential health tracking</CardDescription>
                  </div>
                  {!isPremium && (
                    <Badge variant="outline" className="text-muted-foreground">
                      Current Plan
                    </Badge>
                  )}
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-bold">Free</span>
                  <span className="text-muted-foreground ml-1">forever</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
              <Separator />
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Access to All Basic Features</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Personalized AI Health Insights</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Comprehensive Historical Data</span>
                  </div>

               
                  <div className="flex items-center gap-3">
                    <X className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-muted-foreground">
                    Exclusive Priority Booking
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <X className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-muted-foreground">
                    Expedited Test Results
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" className="w-full" disabled>
                  {isPremium ? "Basic Plan" : "Current Plan"}
                </Button>
              </CardFooter>
            </Card>

            {/* Premium Plan */}
            <Card
              className={`border ${isPremium ? "border-green-500" : "border-primary"} shadow-sm hover:shadow-md transition-all relative`}
            >
              {isPremium ? (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-medium shadow-sm">
                  <CheckCircle className="inline-block mr-1 h-4 w-4" />
                  Active Plan
                </div>
              ) : (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-medium shadow-sm">
                  <Sparkles className="inline-block mr-1 h-4 w-4" />
                  Recommended
                </div>
              )}
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">Premium</CardTitle>
                    <CardDescription>
                      For health-conscious individuals
                    </CardDescription>
                  </div>
                  <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
                    Popular
                  </Badge>
                </div>
                <div className="mt-4">
                  <span className="text-3xl font-bold">
                    {billingPeriod === "monthly" ? "$9.99" : "$95.90"}
                  </span>
                  <span className="text-muted-foreground ml-1">
                    /{billingPeriod === "monthly" ? "month" : "year"}
                  </span>
                  {billingPeriod === "yearly" && (
                    <Badge className="ml-2 bg-green-100 text-green-800">
                      Save $23.98
                    </Badge>
                  )}
                </div>
              </CardHeader>
                <CardContent className="space-y-4">
                <Separator />
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Access to All Basic Features</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Personalized AI Health Insights</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Comprehensive Historical Data</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Exclusive Priority Booking</span>
                  </div>
                  <div className="flex items-center gap-3">
                  <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                  <span>Expedited Test Results</span>
                  </div>
                </div>
                </CardContent>
                <CardFooter>
  {isPremium ? (
    <Button
      className="w-full bg-green-500 hover:bg-green-600"
      disabled
    >
      <CheckCircle className="mr-2 h-4 w-4" />
      Currently Active
    </Button>
  ) : (
    <form 
      action="https://www.paypal.com/cgi-bin/webscr" 
      method="post" 
      target="_top"
      className="w-full"
    >
      <input type="hidden" name="cmd" value="_s-xclick" />
      <input type="hidden" name="hosted_button_id" value="R5LEPWAREYQ2C" />
      <input type="hidden" name="currency_code" value="USD" />
      <button
        type="submit"
        className="w-full inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4"
        disabled={isUpgrading}
      >
        {isUpgrading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Upgrading...
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            Upgrade Now
          </>
        )}
      </button>
    </form>
  )}
</CardFooter>
            </Card>
          </div>
        </div>

        {/* Features Section */}
        <div className="mb-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">Premium Features</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              {isPremium
                ? "Features you're currently enjoying"
                : "Discover what you get with our Premium plan"}
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="border-none shadow-sm hover:shadow-md transition-all bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                <div className="mb-5 inline-flex p-3 rounded-lg bg-primary/10">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">
                  Advanced AI Analysis
                </h3>
                <p className="text-sm text-muted-foreground">
                  Our AI analyzes your test results to provide personalized
                  insights and recommendations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm hover:shadow-md transition-all bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                <div className="mb-5 inline-flex p-3 rounded-lg bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">
                  Historical Data Tracking
                </h3>
                <p className="text-sm text-muted-foreground">
                  Track your health metrics over time with interactive charts
                  and visualizations.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm hover:shadow-md transition-all bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                <div className="mb-5 inline-flex p-3 rounded-lg bg-primary/10">
                  <Calendar className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Priority Booking</h3>
                <p className="text-sm text-muted-foreground">
                  Get priority access to appointment slots at our partner labs
                  without long wait times.
                </p>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm hover:shadow-md transition-all bg-gradient-to-b from-primary/5 to-transparent">
              <CardContent className="pt-6">
                <div className="mb-5 inline-flex p-3 rounded-lg bg-primary/10">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-medium mb-2">Faster Results</h3>
                <p className="text-sm text-muted-foreground">
                  Get your test results faster with priority processing and
                  immediate notifications.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Testimonials */}
        <div className="mb-20 bg-muted/30 py-16 px-4 rounded-3xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">What Our Members Say</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Hear from our premium members about their experience
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="bg-background border-none shadow-sm">
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 text-yellow-400 fill-yellow-400"
                      />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6">
                    "{testimonial.content}"
                  </p>
                  <div className="flex items-center">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">
                        {testimonial.name}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="mb-20 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Find answers to common questions about our premium plan
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="border-b"
              >
                <AccordionTrigger className="text-left font-medium py-4 hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>

    
        </div>

        {/* CTA Section */}
        {!isPremium && (
          <div className="mb-12">
            <Card className="border-none shadow-lg bg-gradient-to-r from-primary/5 via-primary/10 to-primary/5 rounded-3xl overflow-hidden">
              <CardContent className="p-10 md:p-16 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="text-center md:text-left max-w-xl">
                  <h2 className="text-3xl font-bold mb-4">
                    Ready to transform your health journey?
                  </h2>
                  <p className="text-muted-foreground mb-0">
                    Join thousands of members who are taking control of their
                    health with our premium features.
                  </p>
                </div>
     
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </PatientLayout>
  );
}
