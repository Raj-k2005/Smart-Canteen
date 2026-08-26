import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Zap,
  Clock,
  Smartphone,
  ShieldCheck,
  Sparkles,
  QrCode,
  Star,
  Utensils,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { foodItems, testimonials } from "@/lib/mock-data";
import { FoodCard } from "@/components/FoodCard";

export const Route = createFileRoute("/")({
  component: Landing,
});

function Landing() {
  return (
    <main className="pb-24">
      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-12 md:pt-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-5 inline-flex items-center gap-2 rounded-full glass px-3 py-1 text-xs font-medium">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span>AI-powered campus dining</span>
            </div>
            <h1 className="text-balance text-4xl font-bold tracking-tight md:text-6xl">
              Skip the Queue.{" "}
              <span className="gradient-text">Grab Your Food Smarter.</span>
            </h1>
            <p className="mt-5 max-w-lg text-balance text-base text-muted-foreground md:text-lg">
              Pre-order from your campus canteen, pick a slot, and breeze in
              with a digital token. No more lunch-break sprints.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/dashboard">
                <Button size="lg" className="rounded-full gradient-hero text-primary-foreground shadow-glow hover:opacity-90">
                  Order Now <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button size="lg" variant="outline" className="rounded-full">
                  View Menu
                </Button>
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-warning text-warning" /> 4.9 rating
              </div>
              <div>20K+ orders / month</div>
              <div className="hidden md:block">15 campuses</div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="relative"
          >
            <div className="absolute -inset-8 -z-10 rounded-full gradient-hero opacity-20 blur-3xl" />
            <div className="relative aspect-square overflow-hidden rounded-3xl glass-strong shadow-elev">
              <img
                src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=80"
                alt="Delicious food"
                className="h-full w-full object-cover"
              />
            </div>
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
              className="absolute -left-4 bottom-10 hidden rounded-2xl glass-strong p-3 shadow-elev md:block"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-success/15 text-success">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Avg. wait</div>
                  <div className="text-sm font-bold">2 min 14s</div>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8 }}
              className="absolute -right-4 top-12 hidden rounded-2xl glass-strong p-3 shadow-elev md:block"
            >
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/15 text-primary">
                  <QrCode className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Token</div>
                  <div className="text-sm font-bold">T-21 ready</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Built for hungry, busy students</h2>
          <p className="mt-3 text-muted-foreground">
            Every feature crafted to give you back your lunch break.
          </p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            { icon: Zap, title: "Instant Pre-Orders", text: "Order in seconds. Pickup when you arrive." },
            { icon: QrCode, title: "Digital Tokens", text: "Show your QR token. No paperwork, no queue." },
            { icon: Clock, title: "Slot Booking", text: "Pick a 5-min window. Food's ready on time." },
            { icon: TrendingUp, title: "Smart Recommendations", text: "AI suggests meals you'll actually love." },
            { icon: ShieldCheck, title: "Secure Payments", text: "UPI, cards, wallets — fully encrypted." },
            { icon: Smartphone, title: "Mobile-First", text: "Designed for phones. Works everywhere." },
          ].map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              className="rounded-2xl glass p-6 shadow-soft"
            >
              <div className="mb-4 grid h-11 w-11 place-items-center rounded-xl gradient-hero text-primary-foreground shadow-glow">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-8">
        <div className="rounded-3xl glass-strong p-8 shadow-elev md:p-14">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">How it works</h2>
            <p className="mt-3 text-muted-foreground">Three taps to your favorite meal.</p>
          </div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { step: "01", title: "Browse & Pick", text: "Open the menu, filter by craving, add to cart.", icon: Utensils },
              { step: "02", title: "Choose a Slot", text: "Pay and select a pickup window that works.", icon: Clock },
              { step: "03", title: "Skip the Queue", text: "Walk in, scan your token, grab your food.", icon: QrCode },
            ].map((s, i) => (
              <motion.div
                key={s.step}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="absolute -top-3 right-4 text-5xl font-black opacity-10">{s.step}</div>
                <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <s.icon className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular dishes */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-8">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-3xl font-bold md:text-4xl">Popular today</h2>
            <p className="mt-2 text-muted-foreground">What everyone's grabbing right now.</p>
          </div>
          <Link to="/dashboard" className="hidden text-sm font-medium text-primary hover:underline md:block">
            See full menu →
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {foodItems.filter((i) => i.popular).slice(0, 4).map((item, i) => (
            <FoodCard key={item.id} item={item} index={i} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold md:text-4xl">Loved on campus</h2>
          <p className="mt-3 text-muted-foreground">Real students. Real shorter queues.</p>
        </div>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl glass p-6 shadow-soft"
            >
              <div className="mb-3 flex gap-0.5 text-warning">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm leading-relaxed">"{t.text}"</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full gradient-hero text-sm font-bold text-primary-foreground">
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto mt-24 max-w-7xl px-4 md:px-8">
        <div className="overflow-hidden rounded-3xl gradient-hero p-10 text-center shadow-elev md:p-16">
          <h2 className="text-balance text-3xl font-bold text-primary-foreground md:text-5xl">
            Ready to skip the queue?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base text-primary-foreground/85">
            Join thousands of students reclaiming their lunch breaks.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/signup">
              <Button size="lg" className="rounded-full bg-background text-foreground hover:bg-background/90">
                Get Started Free
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="rounded-full border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
                Browse Menu
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
