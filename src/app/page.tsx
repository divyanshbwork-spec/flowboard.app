"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Zap, Users, Shield, BarChart3, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Zap,
    title: "Real-time Collaboration",
    description: "See updates instantly across your entire team. Cards move, comments appear, and assignments sync live.",
  },
  {
    icon: Users,
    title: "Client Portal",
    description: "Invite clients with limited access. Let them track progress, comment, and upload files — without seeing internals.",
  },
  {
    icon: Shield,
    title: "Role-based Permissions",
    description: "Owner, Admin, Member, and Client roles with fine-grained controls over what each person can see and do.",
  },
  {
    icon: BarChart3,
    title: "Activity Tracking",
    description: "Full audit trail of every action across boards, cards, and team members. Never lose context.",
  },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Founder, Pixel Agency",
    content: "FlowBoard replaced three different tools for us. Client communication, task tracking, and file sharing — all in one place.",
    rating: 5,
  },
  {
    name: "Marcus Rivera",
    role: "Project Manager, Drift Studio",
    content: "The client portal alone is worth it. Clients feel involved without being able to mess things up.",
    rating: 5,
  },
  {
    name: "Priya Sharma",
    role: "CEO, Nova Labs",
    content: "We onboarded 8 clients in a week. The invite flow is so clean they didn't need any training.",
    rating: 5,
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="fixed top-0 inset-x-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-600 rounded-lg flex items-center justify-center">
              <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
            </div>
            <span className="font-semibold text-gray-900 text-lg tracking-tight">FlowBoard</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <Link href="#features" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Features</Link>
            <Link href="#pricing" className="text-sm text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">Sign in</Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white">
                Get started free
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 rounded-full px-4 py-1.5 text-sm font-medium mb-8 border border-brand-100">
              <span className="w-1.5 h-1.5 bg-brand-500 rounded-full"></span>
              Built for creative agencies
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-[1.1] tracking-tight mb-6">
              Project management
              <br />
              <span className="text-brand-600">clients will love.</span>
            </h1>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed mb-10">
              FlowBoard brings your team and clients together. Manage boards, track tasks, and collaborate in real time — all with the right level of access for each person.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="bg-brand-600 hover:bg-brand-700 text-white h-12 px-8 text-base">
                  Start for free
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                  Sign in
                </Button>
              </Link>
            </div>
            <p className="text-sm text-gray-400 mt-4">No credit card required · Free plan available</p>
          </motion.div>
        </div>

        {/* App Preview */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-5xl mx-auto mt-16"
        >
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-4 shadow-xl">
            <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
              {/* Mock board header */}
              <div className="border-b border-gray-100 px-6 py-4 flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
                <div className="ml-3 flex-1 bg-gray-50 rounded-md h-7 border border-gray-100"></div>
              </div>
              {/* Mock kanban */}
              <div className="flex gap-4 p-6 overflow-hidden">
                {["To Do", "In Progress", "Review", "Done"].map((col, i) => (
                  <div key={col} className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{col}</div>
                    <div className="space-y-2">
                      {Array.from({ length: i === 1 ? 3 : i === 0 ? 2 : 1 }).map((_, j) => (
                        <div
                          key={j}
                          className="bg-white border border-gray-100 rounded-lg p-3 shadow-sm"
                        >
                          <div className="h-3 bg-gray-100 rounded w-4/5 mb-2"></div>
                          <div className="h-2 bg-gray-50 rounded w-3/5"></div>
                          {j === 0 && i === 1 && (
                            <div className="mt-2 flex gap-1">
                              <div className="w-5 h-5 rounded-full bg-brand-100"></div>
                              <div className="w-5 h-5 rounded-full bg-pink-100"></div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Everything your agency needs</h2>
            <p className="text-lg text-gray-500">Built with the specific workflows of creative agencies in mind.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm"
              >
                <div className="w-10 h-10 bg-brand-50 rounded-lg flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-brand-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Simple pricing</h2>
            <p className="text-lg text-gray-500">Start free, upgrade when you need more.</p>
          </div>
          <div className="grid md:grid-cols-2 gap-8">
            {/* Free */}
            <div className="border border-gray-200 rounded-2xl p-8">
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Free</h3>
                <div className="mt-2">
                  <span className="text-4xl font-bold text-gray-900">$0</span>
                  <span className="text-gray-500 ml-1">/ month</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {["1 workspace", "Up to 5 boards", "Up to 5 members", "Basic task management"].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-600">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button variant="outline" className="w-full">Get started free</Button>
              </Link>
            </div>
            {/* Pro */}
            <div className="border-2 border-brand-500 rounded-2xl p-8 bg-brand-50 relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="bg-brand-600 text-white text-xs font-semibold px-3 py-1 rounded-full">MOST POPULAR</span>
              </div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Pro</h3>
                <div className="mt-2">
                  <span className="text-4xl font-bold text-gray-900">$19</span>
                  <span className="text-gray-500 ml-1">/ month</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8">
                {[
                  "Unlimited workspaces",
                  "Unlimited boards & members",
                  "Client portal & invites",
                  "File attachments (10GB)",
                  "Priority support",
                  "Advanced analytics",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-brand-600 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/signup">
                <Button className="w-full bg-brand-600 hover:bg-brand-700 text-white">
                  Start Pro trial
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 text-center mb-12">Loved by agencies</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">"{t.content}"</p>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{t.name}</p>
                  <p className="text-gray-500 text-xs">{t.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Start managing better today</h2>
          <p className="text-lg text-gray-500 mb-8">Join agencies already using FlowBoard to deliver better client work.</p>
          <Link href="/signup">
            <Button size="lg" className="bg-brand-600 hover:bg-brand-700 text-white h-12 px-8 text-base">
              Create your workspace
              <ArrowRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-brand-600 rounded-md flex items-center justify-center">
              <Zap className="w-3 h-3 text-white" strokeWidth={2.5} />
            </div>
            <span className="text-sm font-medium text-gray-700">FlowBoard</span>
          </div>
          <p className="text-sm text-gray-400">© {new Date().getFullYear()} FlowBoard. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
