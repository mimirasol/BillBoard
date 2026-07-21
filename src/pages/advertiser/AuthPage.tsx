import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth, type SignupInput } from "../../context/AuthContext";
import { BoltIcon } from "../../components/icons";
import { ArrowRight } from "../../components/dashboard/icons";

export default function AuthPage({ mode: initial = "login" }: { mode?: "login" | "signup" }) {
  const [mode, setMode] = useState<"login" | "signup">(initial);
  const { login, signup, isAuthed } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (isAuthed) navigate("/advertiser/dashboard", { replace: true });
  }, [isAuthed, navigate]);

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const res = login(String(f.get("email")), String(f.get("password")));
    if (!res.ok) setError(res.error);
    else navigate("/advertiser/dashboard");
  };

  const handleSignup = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const input: SignupInput = {
      businessName: String(f.get("businessName")),
      ownerName: String(f.get("ownerName")),
      email: String(f.get("email")),
      password: String(f.get("password")),
      contactNumber: String(f.get("contactNumber")),
      address: String(f.get("address")),
      website: String(f.get("website") || ""),
      facebook: String(f.get("facebook") || ""),
      instagram: String(f.get("instagram") || ""),
      registrationNumber: String(f.get("registrationNumber") || ""),
    };
    const res = signup(input);
    if (!res.ok) setError(res.error);
    else navigate("/advertiser/dashboard");
  };

  return (
    <div className="min-h-screen bg-cloud text-ink grid lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-ink p-12 text-white">
        <div className="absolute inset-0 grid-paper-dark opacity-40" />
        <Link to="/" className="relative flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white">
            <span className="block h-4 w-4 rounded-sm bg-pink" />
          </span>
          <span className="display text-xl">
            BILL<span className="text-pink">BOARD</span>
          </span>
        </Link>

        <div className="relative">
          <span className="pill bg-yolk text-ink">
            <BoltIcon className="h-4 w-4" /> ADVERTISER PORTAL
          </span>
          <h1 className="display mt-5 text-5xl xl:text-6xl leading-[0.95]">
            Put your brand<br />
            <span className="text-pink">on the board.</span>
          </h1>
          <p className="mt-4 max-w-md text-white/60">
            Create an advertiser account to launch Hero, Featured, and Swipe
            campaigns, track performance, and manage payments — all in one place.
          </p>
        </div>

        <div className="relative flex gap-6 text-sm">
          {[
            ["3 tiers", "Hero · Featured · Swipe"],
            ["Live analytics", "Clicks, CTR & bookmarks"],
            ["Mock payments", "No real charge"],
          ].map(([t, s]) => (
            <div key={t}>
              <div className="display text-lg text-yolk">{t}</div>
              <div className="text-white/50">{s}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink">
                <span className="block h-4 w-4 rounded-sm bg-yolk" />
              </span>
              <span className="display text-xl">
                BILL<span className="text-pink">BOARD</span>
              </span>
            </Link>
          </div>

          <div className="mb-6 inline-flex rounded-full border-2 border-ink bg-white p-1">
            {(["login", "signup"] as const).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError(undefined);
                }}
                className={`rounded-full px-6 py-2 text-sm font-bold capitalize transition-colors ${
                  mode === m ? "bg-pink text-white" : "text-ink/60"
                }`}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 rounded-xl border-2 border-red-300 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              {error}
            </div>
          )}

          <AnimatePresence mode="wait">
            {mode === "login" ? (
              <motion.form
                key="login"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                onSubmit={handleLogin}
                className="space-y-4"
              >
                <h2 className="display text-3xl">Welcome back</h2>
                <p className="-mt-2 text-sm text-ink/55">
                  Log in to manage your campaigns.
                </p>
                <L label="Business email">
                  <input name="email" type="email" required className="input" placeholder="team@crumb.com" />
                </L>
                <L label="Password">
                  <input name="password" type="password" required className="input" placeholder="••••••••" />
                </L>
                <button className="btn-primary w-full text-base !py-3.5">
                  Log in <ArrowRight className="h-4 w-4" />
                </button>
                <p className="rounded-xl bg-yolk/20 px-3 py-2 text-xs text-ink/70">
                  <b>Demo login:</b> team@crumb.com · crumb123
                </p>
              </motion.form>
            ) : (
              <motion.form
                key="signup"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                onSubmit={handleSignup}
                className="space-y-4"
              >
                <h2 className="display text-3xl">Create advertiser account</h2>
                <p className="-mt-2 text-sm text-ink/55">
                  Register your business to start advertising.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <L label="Business name">
                    <input name="businessName" required className="input" placeholder="CRUMB Bakehouse" />
                  </L>
                  <L label="Owner name">
                    <input name="ownerName" required className="input" placeholder="Marco Diaz" />
                  </L>
                </div>
                <L label="Business email">
                  <input name="email" type="email" required className="input" placeholder="team@business.com" />
                </L>
                <div className="grid grid-cols-2 gap-3">
                  <L label="Password">
                    <input name="password" type="password" required className="input" placeholder="••••••••" />
                  </L>
                  <L label="Contact number">
                    <input name="contactNumber" required className="input" placeholder="+63 900 000 0000" />
                  </L>
                </div>
                <L label="Business address">
                  <input name="address" required className="input" placeholder="Street, City, Country" />
                </L>
                <div className="grid grid-cols-2 gap-3">
                  <L label="Website (optional)">
                    <input name="website" className="input" placeholder="https://…" />
                  </L>
                  <L label="Facebook / Instagram">
                    <input name="facebook" className="input" placeholder="@yourbrand" />
                  </L>
                </div>
                <L label="Business reg. no. (optional)">
                  <input name="registrationNumber" className="input" placeholder="BN-2026-00000" />
                </L>
                <input type="hidden" name="instagram" />
                <button className="btn-primary w-full text-base !py-3.5">
                  Create account <ArrowRight className="h-4 w-4" />
                </button>
                <p className="text-center text-xs text-ink/50">
                  New accounts start as <b>Pending Verification</b>.
                </p>
              </motion.form>
            )}
          </AnimatePresence>

          <div className="mt-8 text-center text-sm text-ink/50">
            <Link to="/" className="font-semibold hover:text-pink">
              ← Back to the billboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-ink/50">
        {label}
      </span>
      {children}
    </label>
  );
}
