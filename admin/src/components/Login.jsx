import { useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { backendUrl } from "../App";
import { assets } from "../assets/paths";

function Login({ setToken }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    if (!backendUrl) {
      toast.error("Backend URL is not set.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await axios.post(`${backendUrl}/users/admin`, {
        email,
        password,
      });

      if (response.data.success) {
        setToken(response.data.data);
        toast.success("Login successful");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="relative hidden overflow-hidden border-r border-border bg-surface-inverse lg:flex lg:flex-col lg:justify-between p-12 text-white">
        <div className="relative z-10">
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#cbb69b]">
            Runway Era
          </p>
          <h2 className="font-display mt-3 text-4xl font-bold leading-tight tracking-tight">
            Admin Studio
          </h2>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-300">
            Manage products, inventory photography, customer orders, and store metrics from one workspace.
          </p>
        </div>

        <div className="relative z-10 overflow-hidden rounded-[2px] border border-white/15 bg-neutral-900/50">
          <img
            src={assets.welcome}
            alt="Runway Era studio"
            className="h-72 w-full object-cover object-center opacity-90"
          />
        </div>

        <p className="relative z-10 text-xs uppercase tracking-[0.14em] text-neutral-400">
          Authorized Personnel Only
        </p>
      </div>

      {/* Right Sign In Form */}
      <div className="flex items-center justify-center px-6 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <img src={assets.logo} alt="Runway Era" className="mb-8 h-10 w-auto object-contain lg:hidden" />

          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
            Administration
          </p>
          <h1 className="font-display mt-2 text-3xl sm:text-4xl font-bold text-foreground">
            Sign In
          </h1>
          <p className="mt-2 text-sm text-foreground-muted">
            Enter your admin credentials to access the Runway Era studio.
          </p>

          <form onSubmit={onSubmitHandler} className="mt-8 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-email"
                className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                required
                className="w-full rounded-[2px] border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-[2px] border border-border bg-background px-3.5 py-2.5 pr-11 text-sm text-foreground placeholder:text-foreground-subtle focus-visible:border-border-strong focus-visible:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-[2px] p-1 text-foreground-muted hover:text-foreground cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-[2px] border border-primary bg-primary px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground transition-colors hover:bg-neutral-800 disabled:opacity-60 cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default Login;
