import Link from "next/link"
import Head from 'next/head';

import Image from "next/image"
import { Button } from "@/components/ui/button"
import {
  CheckCircle,
  Calendar,
  FileText,
  Brain,
  Shield,
  Menu,
  Star,
  ArrowRight,
  ChevronRight,
  X,
  Instagram,
  Linkedin,
  Facebook,
  Sparkles,
  Zap,
  Clock,
  Users,
  Building,
  BarChart3,
} from "lucide-react"

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-slate-950 to-slate-900 text-white">
      <Header />
      <main>
        <HeroSection />
        <StatsSection />
        <FeaturesSection />
        <TestimonialsSection />
        <PricingSection />
        <CtaSection />
      </main>
      <Footer />
    </div>
  )
}

function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          
          <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-400 bg-clip-text text-transparent">
            MediScanAI
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="#features" className="text-sm font-medium text-slate-300 hover:text-teal-400 transition-colors">
            Features
          </Link>
          <Link
            href="#testimonials"
            className="text-sm font-medium text-slate-300 hover:text-teal-400 transition-colors"
          >
            Testimonials
          </Link>
          <Link href="#pricing" className="text-sm font-medium text-slate-300 hover:text-teal-400 transition-colors">
            Pricing
          </Link>
          <Link href="tel:+213796295212" className="text-sm font-medium text-red-300 hover:text-red-400 transition-colors">
            Emergency Assisstance
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white hover:bg-slate-800">
              Log In
            </Button>
          </Link>
          <Link href="/signup">
            <Button
              size="sm"
              className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white border-0"
            >
              Sign Up
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="md:hidden">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full text-slate-300 hover:text-white hover:bg-slate-800"
          >
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </div>
      </div>
    </header>
  )
}

function HeroSection() {
  return (
    <section className="relative overflow-hidden py-20 md:py-28 lg:py-32">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-[url('/placeholder.svg?height=20&width=20')] bg-[length:30px_30px] opacity-5"></div>

      {/* Glowing Orbs */}
      <div className="absolute top-20 right-[10%] h-64 w-64 rounded-full bg-emerald-500/20 blur-[100px]"></div>
      <div className="absolute bottom-20 left-[10%] h-64 w-64 rounded-full bg-teal-500/20 blur-[100px]"></div>
      <div className="absolute top-40 left-[20%] h-32 w-32 rounded-full bg-cyan-500/20 blur-[80px]"></div>

      <div className="container relative">
        <div className="grid gap-12 lg:grid-cols-2 items-center">
          <div className="flex flex-col space-y-8">
            <div className="inline-flex items-center rounded-full border border-slate-700 bg-slate-800/50 px-4 py-1.5 text-sm font-medium text-teal-400">
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              AI-Powered Medical Testing
            </div>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
              <span className="block">Medical Testing</span>
              <span className="mt-1 block bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                Reimagined
              </span>
            </h1>

            <p className="text-xl text-slate-400 max-w-xl">
              Book appointments online, visit our partner labs, and receive digital results with AI-powered insights
              that make understanding your health simple.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/signup">
              <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-full px-8 h-12 text-base border-0 shadow-lg shadow-teal-900/20">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              </Link>
              <Button
                variant="outline"
                className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full px-8 h-12 text-base"
              >
                View Demo
              </Button>
            </div>

            <div className="flex items-center gap-4 text-sm text-slate-400">
              <div className="flex -space-x-2">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-8 w-8 rounded-full border-2 border-slate-900 bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xs font-medium text-white"
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                ))}
              </div>
              <div>
                <span className="font-medium text-white">500K+</span> users trust MediScanAI
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-0.5 rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-600 opacity-20 blur-xl"></div>
            <div className="relative rounded-3xl border border-slate-800 bg-slate-900/90 p-2 shadow-2xl">
              <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-950">
                <Image
                  src="/bg.png"
                  alt="MediScanAI Dashboard"
                  width={600}
                  height={480}
                  className="  object-cover"
                />
              </div>

              {/* Floating Elements */}
              <div className="absolute -right-12 top-1/4 rounded-xl border border-slate-800 bg-slate-900 p-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Results Ready</div>
                    <div className="text-xs text-slate-400">Blood Test #4872</div>
                  </div>
                </div>
              </div>

              <div className="absolute -left-12 bottom-1/4 rounded-xl border border-slate-800 bg-slate-900 p-3 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-sm font-medium">Appointment</div>
                    <div className="text-xs text-slate-400">Tomorrow, 10:00 AM</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function StatsSection() {
  const stats = [
    { icon: <Users className="h-5 w-5" />, value: "500K+", label: "Active Users" },
    { icon: <Building className="h-5 w-5" />, value: "1,000+", label: "Lab Partners" },
    { icon: <BarChart3 className="h-5 w-5" />, value: "98%", label: "Satisfaction Rate" },
    { icon: <Clock className="h-5 w-5" />, value: "24h", label: "Average Result Time" },
  ]

  return (
    <section className="border-y border-slate-800 bg-slate-900/50">
      <div className="container py-12">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {stats.map((stat, index) => (
            <div key={index} className="flex flex-col items-center justify-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-700 text-teal-400 mb-4">
                {stat.icon}
              </div>
              <div className="text-3xl font-bold bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
                {stat.value}
              </div>
              <div className="mt-1 text-sm text-slate-400">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      icon: <Calendar className="h-6 w-6" />,
      title: "Easy Booking",
      description: "Book lab tests online in minutes with our simple scheduling system.",
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Digital Results",
      description: "Access your test results digitally as soon as they're available.",
    },
    {
      icon: <Brain className="h-6 w-6" />,
      title: "AI Analysis",
      description: "Get AI-powered insights and explanations for your test results.",
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Secure & Private",
      description: "Your health data is encrypted and protected with enterprise-grade security.",
    },
    {
      icon: <Zap className="h-6 w-6" />,
      title: "Fast Processing",
      description: "Get your results faster with our optimized lab processing system.",
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Family Accounts",
      description: "Manage health records for your entire family in one place.",
    },
  ]

  return (
    <section id="features" className="py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <div className="inline-flex items-center rounded-full border border-slate-800 bg-slate-800/50 px-4 py-1.5 text-sm font-medium text-teal-400 mb-4">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Key Features
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Everything you need for{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              better health
            </span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            Our platform is designed to make medical testing simple, fast, and insightful.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative rounded-2xl border border-slate-800 bg-slate-900/50 p-8 transition-all hover:border-teal-900 hover:bg-slate-800/50"
            >
              <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-0 transition-opacity group-hover:opacity-10"></div>
              <div className="relative">
                <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-slate-800 to-slate-700 text-teal-400 group-hover:text-teal-300 transition-colors">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function TestimonialsSection() {
  const testimonials = [
    {
      quote:
        "MediScanAI has completely transformed how I manage my health. The process is seamless, and the AI insights help me understand my results without medical jargon.",
      author: "Sarah Johnson",
      role: "MediScanAI User",
    },
    {
      quote:
        "As a busy professional, I appreciate how quick and easy it is to book tests and get results. The AI explanations are incredibly helpful.",
      author: "Michael Chen",
      role: "Premium Member",
    },
    {
      quote:
        "The family account feature lets me manage healthcare for my entire family. It's been a game-changer for us.",
      author: "Jessica Rodriguez",
      role: "Family Plan User",
    },
  ]

  return (
    <section id="testimonials" className="relative py-24 md:py-32 overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 h-64 w-64 rounded-full bg-emerald-500/10 blur-[100px]"></div>
      <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-teal-500/10 blur-[100px]"></div>

      <div className="container relative">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <div className="inline-flex items-center rounded-full border border-slate-800 bg-slate-800/50 px-4 py-1.5 text-sm font-medium text-teal-400 mb-4">
            <Star className="mr-1.5 h-3.5 w-3.5 fill-teal-400" />
            Testimonials
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Loved by{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              thousands
            </span>
          </h2>
          <p className="mt-4 text-lg text-slate-400">
            Hear what our users have to say about their experience with MediScanAI.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="relative rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-xl">
              <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-5"></div>
              <div className="relative">
                <div className="flex mb-6">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 fill-teal-400 text-teal-400" />
                  ))}
                </div>
                <blockquote className="text-lg font-medium text-slate-300 mb-6">"{testimonial.quote}"</blockquote>
                <div className="flex items-center">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-xs font-medium text-white">
                    {testimonial.author.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <div className="font-medium text-white">{testimonial.author}</div>
                    <div className="text-sm text-slate-400">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function PricingSection() {
  const basicFeatures = ["Basic test booking", "Digital results", "Email notifications", "Basic result explanations"]

  const premiumFeatures = [
    "All Basic features",
    "Priority appointments",
    "Advanced AI analysis",
    "Historical data tracking",
    "Personalized health insights",
    "24/7 chat support",
  ]

  return (
    <section id="pricing" className="border-t border-slate-800 py-24 md:py-32">
      <div className="container">
        <div className="mx-auto max-w-2xl text-center mb-16">
          <div className="inline-flex items-center rounded-full border border-slate-800 bg-slate-800/50 px-4 py-1.5 text-sm font-medium text-teal-400 mb-4">
            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
            Pricing
          </div>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Simple,{" "}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              transparent
            </span>{" "}
            pricing
          </h2>
          <p className="mt-4 text-lg text-slate-400">Choose the plan that works for you.</p>
        </div>

        <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-2">
          {/* Basic Plan */}
          <div className="relative rounded-2xl border border-slate-800 bg-slate-900/50 p-8 shadow-xl">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-slate-800 to-slate-700 opacity-0 transition-opacity hover:opacity-10"></div>
            <div className="relative">
              <div className="inline-flex items-center rounded-full bg-slate-800 px-3 py-1 text-sm font-medium text-slate-300 mb-4">
                Basic
              </div>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl font-bold text-white">Free</span>
              </div>
              <p className="text-slate-400 mb-6">Perfect for individuals who need basic medical testing services.</p>
              <ul className="space-y-4 mb-8">
                {basicFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="mr-3 h-5 w-5 text-emerald-500" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant="outline"
                className="w-full border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white h-12 text-base"
              >
                Get Started
              </Button>
            </div>
          </div>

          {/* Premium Plan */}
          <div className="relative rounded-2xl border border-teal-900/50 bg-gradient-to-b from-slate-900 to-slate-900/95 p-8 shadow-xl">
            <div className="absolute -inset-px rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 opacity-10"></div>
            <div className="absolute -top-5 right-8 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-1 text-xs font-medium text-white shadow-lg">
              Most Popular
            </div>
            <div className="relative">
              <div className="inline-flex items-center rounded-full bg-teal-500/20 px-3 py-1 text-sm font-medium text-teal-400 mb-4">
                Premium
              </div>
              <div className="flex items-baseline mb-6">
                <span className="text-4xl font-bold text-white">$9.99</span>
                <span className="ml-1 text-slate-400">/month</span>
              </div>
              <p className="text-slate-400 mb-6">
                For those who want comprehensive health insights and premium features.
              </p>
              <ul className="space-y-4 mb-8">
                {premiumFeatures.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <CheckCircle className="mr-3 h-5 w-5 text-emerald-500" />
                    <span className="text-slate-300">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white h-12 text-base border-0 shadow-lg shadow-teal-900/20">
                Get Premium
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CtaSection() {
  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-[url('/placeholder.svg?height=20&width=20')] bg-[length:30px_30px] opacity-5"></div>
      <div className="absolute top-0 right-0 h-64 w-64 rounded-full bg-emerald-500/20 blur-[100px]"></div>
      <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-teal-500/20 blur-[100px]"></div>

      <div className="container relative">
        <div className="mx-auto max-w-3xl rounded-3xl border border-slate-800 bg-slate-900/80 p-8 md:p-12 lg:p-16 backdrop-blur-sm shadow-2xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
              Ready to take control of your health?
            </h2>
            <p className="mt-6 text-xl text-slate-400">
              Join thousands of users who are making informed health decisions with MediScanAI.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <Link href="/signup">
                <Button className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white rounded-full px-8 h-12 text-base border-0 shadow-lg shadow-teal-900/20 group">
                  Sign Up Now
                  <ChevronRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  variant="outline"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white rounded-full px-8 h-12 text-base"
                >
                  Contact Sales
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-16 text-slate-400">
      <div className="container">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="relative h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600">
                <div className="absolute inset-0 flex items-center justify-center font-bold text-white">MS</div>
                <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-400 bg-clip-text text-transparent">
                MediScanAI
              </span>
            </div>
            <p className="mt-4 max-w-xs">Making medical testing accessible, convenient, and insightful for everyone.</p>
            <div className="mt-6 flex space-x-4">
              <a
                href="#"
                className="rounded-full bg-slate-900 p-2 text-slate-600 hover:bg-teal-500/10 hover:text-teal-400 transition-colors"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="rounded-full bg-slate-900 p-2 text-slate-600 hover:bg-teal-500/10 hover:text-teal-400 transition-colors"
              >
                <X className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="rounded-full bg-slate-900 p-2 text-slate-600 hover:bg-teal-500/10 hover:text-teal-400 transition-colors"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="rounded-full bg-slate-900 p-2 text-slate-600 hover:bg-teal-500/10 hover:text-teal-400 transition-colors"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Product</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Features
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Pricing
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Lab Locations
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Test Catalog
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Company</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Careers
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Blog
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Legal</h3>
            <ul className="space-y-3">
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  Cookie Policy
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-teal-400 transition-colors">
                  HIPAA Compliance
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} MediScanAI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
