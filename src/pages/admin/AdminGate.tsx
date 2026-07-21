import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import AdminLayout from "./AdminLayout";
import { BoltIcon } from "../../components/icons";
import { ArrowRight } from "../../components/dashboard/icons";

/**
 * Admin passkey gate.
 *
 * The console at /admin is locked behind a passkey. The key can be overridden
 * at build time with VITE_ADMIN_PASSKEY (e.g. as a Vercel environment variable);
 * otherwise it falls back to the default below. Access is remembered for the
 * current browser session only, so closing the tab re-locks the console.
 *
 * Note: this is a client-side gate suitable for a demo — the passkey ships in
 * the bundle and is not a substitute for real server-side authentication.
 */
const ADMIN_PASSKEY =
  (import.meta.env.VITE_ADMIN_PASSKEY as string | undefined) ?? "billboard-admin";

const SESSION_KEY = "billboard.admin.v1";

export default function AdminGate() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  if (unlocked) return <AdminLayout />;

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (value === ADMIN_PASSKEY) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      setUnlocked(true);
    } else {
      setError(true);
    }
  };

  return (
    <div className="relative min-h-screen bg-ink text-white grid place-items-center overflow-hidden p-6">
      <div className="absolute inset-0 grid-paper-dark opacity-40" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md rounded-2xl border-2 border-white/15 bg-white p-8 text-ink shadow-[6px_6px_0_0_rgba(255,255,255,0.15)]"
      >
        <Link to="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink">
            <span className="block h-4 w-4 rounded-sm bg-yolk" />
          </span>
          <span className="display text-xl">
            BILL<span className="text-pink">BOARD</span>
          </span>
        </Link>

        <span className="pill mt-6 bg-yolk text-ink">
          <BoltIcon className="h-4 w-4" /> ADMIN CONSOLE
        </span>
        <h1 className="display mt-4 text-3xl leading-tight">
          Enter the<br />
          <span className="text-pink">admin passkey.</span>
        </h1>
        <p className="mt-2 text-sm text-ink/55">
          This area is restricted. Enter the passkey to open the platform control
          console.
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <motion.div animate={error ? { x: [0, -10, 10, -6, 6, 0] } : {}}>
            <label className="block">
              <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/50">
                Passkey
              </span>
              <input
                type="password"
                autoFocus
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  if (error) setError(false);
                }}
                required
                className={`input ${error ? "!border-red-400" : ""}`}
                placeholder="••••••••"
              />
            </label>
          </motion.div>

          {error && (
            <div className="rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              Incorrect passkey. Please try again.
            </div>
          )}

          <button className="btn-primary w-full text-base !py-3.5">
            Unlock console <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-ink/50">
          <Link to="/" className="font-semibold hover:text-pink">
            ← Back to the billboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
