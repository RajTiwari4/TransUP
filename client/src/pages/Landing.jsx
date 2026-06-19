import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Leaf, Truck, Recycle, MapPin, Trash2, ArrowRight, Users, ClipboardList,
  ShieldCheck, Building2, Sparkles,
} from "lucide-react";
import CountUp from "../components/CountUp.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { roleHome } from "../components/ProtectedRoute.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
};

const services = [
  { icon: Truck, title: "Home Waste Pickup", desc: "Schedule doorstep collection in seconds and track it end to end." },
  { icon: Recycle, title: "Recyclable Collection", desc: "Sell paper, plastic, metal & e-waste — see your recycling impact grow." },
  { icon: Trash2, title: "Public Dump Reporting", desc: "Snap, locate and report illegal dumping to keep your city clean." },
  { icon: MapPin, title: "Smart Scheduling", desc: "Pick a date and time that works — we route the nearest crew to you." },
  { icon: ShieldCheck, title: "Verified Drivers", desc: "Every collection is handled by a tracked, accountable driver." },
  { icon: Building2, title: "Smart City Ready", desc: "Built for municipalities to monitor and act on waste in real time." },
];

const steps = [
  { icon: Users, title: "Citizen Requests", desc: "Raise a pickup, recycle or dump report." },
  { icon: Sparkles, title: "Smart Platform", desc: "Request is logged, categorised & queued." },
  { icon: ClipboardList, title: "Admin Assigns", desc: "Control room assigns the right driver." },
  { icon: Truck, title: "Driver Collects", desc: "Crew completes the job & updates status." },
  { icon: Recycle, title: "Recycling", desc: "Waste is segregated and recycled." },
];

export default function Landing() {
  const { user } = useAuth();
  const dashHref = user ? roleHome(user.role) : "/register";

  return (
    <div className="overflow-x-hidden bg-canvas">
      {/* ── Nav ── */}
      <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
          <Link to="/" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white">
              <Leaf size={18} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-ink">TransUP</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-700 md:flex">
            <a href="#services" className="hover:text-primary">Services</a>
            <a href="#how" className="hover:text-primary">How it works</a>
            <a href="#impact" className="hover:text-primary">Impact</a>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <Link to={dashHref} className="btn-primary">Dashboard</Link>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-primary">Get started</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-32 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
          <div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <motion.span
              variants={fadeUp} initial="hidden" animate="show"
              className="chip bg-primary-50 text-primary"
            >
              <Sparkles size={14} /> Smart City Waste Platform
            </motion.span>
            <motion.h1
              variants={fadeUp} initial="hidden" animate="show" custom={1}
              className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-ink md:text-6xl"
            >
              Transforming Waste <br />
              Into <span className="text-primary">Opportunity</span>
            </motion.h1>
            <motion.p
              variants={fadeUp} initial="hidden" animate="show" custom={2}
              className="mt-5 max-w-md text-lg text-slate-500"
            >
              Smart Collection. Efficient Transportation. Sustainable Recycling.
            </motion.p>
            <motion.div
              variants={fadeUp} initial="hidden" animate="show" custom={3}
              className="mt-8 flex flex-wrap gap-3"
            >
              <Link to={user ? dashHref : "/register"} className="btn-primary text-base">
                Request Pickup <ArrowRight size={18} />
              </Link>
              <a href="#services" className="btn-ghost text-base">Explore Platform</a>
            </motion.div>
          </div>

          {/* Animated illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative mx-auto h-72 w-full max-w-md md:h-96"
          >
            <div className="absolute inset-0 rounded-[2rem] bg-gradient-to-br from-primary to-emerald-600 shadow-glow" />
            <motion.div
              className="absolute left-8 top-10 grid h-24 w-20 place-items-center rounded-2xl bg-white/95 shadow-lg"
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <Trash2 className="text-primary" size={34} />
              <span className="absolute -bottom-2 rounded-full bg-ink px-2 py-0.5 text-[10px] font-bold text-white">BIN 78%</span>
            </motion.div>
            <motion.div
              className="absolute bottom-12 right-6 grid h-20 w-28 place-items-center rounded-2xl bg-white/95 shadow-lg"
              animate={{ x: [0, 16, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <Truck className="text-ink" size={36} />
            </motion.div>
            <motion.div
              className="absolute right-10 top-8 grid h-14 w-14 place-items-center rounded-full bg-white/95 shadow-lg"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            >
              <Recycle className="text-accent" size={26} />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="border-y border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-12 md:grid-cols-4">
          {[
            { to: 8, suffix: "", label: "Smart Bins" },
            { to: 4, suffix: "", label: "Collection Trucks" },
            { to: 500, suffix: "+", label: "Requests Processed" },
            { to: 90, suffix: "%", label: "Collection Efficiency" },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <CountUp to={s.to} suffix={s.suffix} className="text-4xl font-extrabold text-primary md:text-5xl" />
              <p className="mt-2 text-sm font-medium text-slate-500">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Services ── */}
      <section id="services" className="mx-auto max-w-7xl px-5 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
            One platform for the whole waste lifecycle
          </h2>
          <p className="mt-3 text-slate-500">
            From the doorstep to the recycling plant — everything connected.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <motion.div
              key={s.title}
              variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
              whileHover={{ y: -6 }}
              className="card group p-6"
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl bg-primary-50 text-primary transition group-hover:bg-primary group-hover:text-white">
                <s.icon size={22} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">{s.title}</h3>
              <p className="mt-1.5 text-sm text-slate-500">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how" className="bg-ink py-20 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">How TransUP works</h2>
            <p className="mt-3 text-slate-400">A single, smooth flow from request to recycling.</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-5">
            {steps.map((s, i) => (
              <motion.div
                key={s.title}
                variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
                className="relative text-center"
              >
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary text-white">
                  <s.icon size={24} />
                </div>
                {i < steps.length - 1 && (
                  <div className="absolute left-[60%] top-7 hidden h-px w-[80%] bg-gradient-to-r from-primary/60 to-transparent md:block" />
                )}
                <h3 className="mt-4 font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-400">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Impact ── */}
      <section id="impact" className="mx-auto max-w-7xl px-5 py-20">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
              Real impact for a cleaner city
            </h2>
            <p className="mt-3 text-slate-500">
              Every pickup, report and recycled kilogram is tracked — turning everyday waste into
              measurable environmental progress.
            </p>
            <div className="mt-8 grid grid-cols-2 gap-4">
              {[
                { v: 12, s: "T", l: "Waste collected" },
                { v: 3, s: "T", l: "CO₂ saved" },
                { v: 85, s: "%", l: "On-time pickups" },
                { v: 20, s: "+", l: "Active citizens" },
              ].map((x, i) => (
                <div key={i} className="card p-5">
                  <CountUp to={x.v} suffix={x.s} className="text-3xl font-extrabold text-primary" />
                  <p className="mt-1 text-sm text-slate-500">{x.l}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="card relative overflow-hidden p-8">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
            <h3 className="text-lg font-bold text-ink">Join the movement</h3>
            <p className="mt-2 text-sm text-slate-500">
              Create a free citizen account and start contributing to a smarter, cleaner city today.
            </p>
            <Link to="/register" className="btn-primary mt-6 w-full">
              Create your account <ArrowRight size={18} />
            </Link>
            <p className="mt-4 text-center text-xs text-slate-400">
              Demo logins available — see the README.
            </p>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white">
                <Leaf size={16} />
              </div>
              <span className="text-lg font-extrabold text-ink">TransUP</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Smart Waste Collection, Transportation, Segregation & Recycling Management Platform.
            </p>
          </div>
          {[
            { h: "Platform", links: ["Home Pickup", "Recycling", "Dump Reports"] },
            { h: "Company", links: ["About", "Smart City", "Careers"] },
            { h: "Support", links: ["Help Center", "Contact", "Privacy"] },
          ].map((col) => (
            <div key={col.h}>
              <p className="text-sm font-bold text-ink">{col.h}</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="hover:text-primary">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} TransUP · A Smart City Initiative · Final Year Major Project
        </div>
      </footer>
    </div>
  );
}
