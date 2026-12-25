import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { assets } from "@/assets";
import { setToken } from "@/features/auth/authSlice";
import Container from "@/components/layout/Container";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { notify } from "@/components/ui/Toast";
import { useDocumentMeta } from "@/hooks/useDocumentMeta";

function Login() {
  useDocumentMeta({ title: "Sign In", noIndex: true });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userToken = useSelector((state) => state.auth.token);

  const [currentState, setCurrentState] = useState("Login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const isSignUp = currentState === "Sign Up";

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (isSignUp && password.length < 8) {
      setFormError("Password must be at least 8 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isSignUp ? "/users/register" : "/users/login";
      const payload = isSignUp ? { name, email, password } : { email, password };
      const response = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}${endpoint}`,
        payload
      );

      dispatch(setToken(response.data.data));
      notify.success(response.data.message);
      navigate("/");
    } catch (error) {
      const message =
        error.response?.data?.message || "Authentication failed. Please try again.";
      setFormError(message);
      notify.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    if (userToken) {
      navigate("/");
    }
  }, [userToken, navigate]);

  return (
    <div className="border-t border-border bg-background">
      <div className="grid min-h-[calc(100vh-72px)] grid-cols-1 lg:grid-cols-2">
        {/* Left Editorial Image Panel */}
        <div className="relative hidden overflow-hidden border-r border-border bg-surface-muted lg:block">
          <img
            src={assets.hero2}
            alt="Runway Era fashion campaign"
            className="h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
          <div className="absolute right-10 bottom-10 left-10 text-white">
            <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-200">
              Runway Era
            </p>
            <p className="font-display mt-2 text-3xl leading-snug">
              Style that sets the trend.
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <Container size="narrow" className="flex items-center justify-center py-14 sm:py-20">
          <div className="w-full max-w-md">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-accent">
              {isSignUp ? "New Account" : "Welcome Back"}
            </p>
            <h1 className="font-display mt-2 text-3xl sm:text-4xl text-foreground">
              {isSignUp ? "Create Account" : "Sign In"}
            </h1>
            <p className="mt-2 text-sm text-foreground-muted">
              {isSignUp
                ? "Register to save your bag and review your orders."
                : "Sign in to access your shopping bag and order history."}
            </p>

            {/* Mode Switcher */}
            <div className="mt-7 grid grid-cols-2 border border-border bg-surface-muted p-1 rounded-[2px]">
              {["Login", "Sign Up"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setCurrentState(mode);
                    setFormError("");
                  }}
                  className={`rounded-[2px] py-2 text-xs font-medium uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    currentState === mode
                      ? "bg-background text-foreground shadow-editorial-card"
                      : "text-foreground-muted hover:text-foreground"
                  }`}
                >
                  {mode === "Login" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
              {isSignUp && (
                <Input
                  label="Full Name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  autoComplete="name"
                  required
                />
              )}

              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
                  autoComplete={isSignUp ? "new-password" : "current-password"}
                  hint={isSignUp ? "Minimum 8 characters." : undefined}
                  className="pr-11"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-[34px] right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-foreground-muted hover:text-foreground cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.6} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.6} />
                  )}
                </button>
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-[2px] border border-danger/30 bg-red-50 px-3.5 py-2.5 text-xs text-danger"
                >
                  {formError}
                </p>
              )}

              <Button type="submit" fullWidth size="lg" loading={submitting} className="mt-2">
                {isSignUp ? "Create Account" : "Sign In"}
              </Button>

              {!isSignUp && (
                <p className="mt-2 text-center text-xs text-foreground-subtle">
                  Password reset is not currently available online. For account assistance, email{" "}
                  <a
                    href="mailto:lokeshverma.tech@gmail.com"
                    className="text-foreground underline underline-offset-4"
                  >
                    lokeshverma.tech@gmail.com
                  </a>
                  .
                </p>
              )}
            </form>
          </div>
        </Container>
      </div>
    </div>
  );
}

export default Login;
