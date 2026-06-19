import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Leaf, Recycle, Truck, Trash2, CheckCircle2 } from "lucide-react";

export default function AuthShell({ children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink p-10 text-white lg:flex">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        </div>
        <Link to="/" className="relative flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-white">
            <Leaf size={18} />
          </div>
          <span className="text-xl font-extrabold">TransUP</span>
        </Link>

        <div className="relative">
          <h2 className="text-3xl font-extrabold leading-tight">
            Transforming Waste <br /> Into Opportunity
          </h2>
          <p className="mt-3 max-w-sm text-slate-300">
            Smart Collection. Efficient Transportation. Sustainable Recycling.
          </p>
          <div className="mt-8 space-y-3">
            {[
              { icon: Truck, t: "Doorstep waste pickups on demand" },
              { icon: Recycle, t: "Recycle and grow your impact score" },
              { icon: Trash2, t: "Report illegal dumping instantly" },
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3 text-sm text-slate-200"
              >
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/10">
                  <f.icon size={18} className="text-primary-100" />
                </span>
                {f.t}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-sm text-slate-400">
          <CheckCircle2 size={16} className="text-primary" /> A Smart City Initiative
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-canvas px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}
