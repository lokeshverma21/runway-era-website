import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronRight,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { assets } from "../assets";
import { toggleSearch } from "@/features/collections/searchSlice";
import { clearToken } from "@/features/auth/authSlice";
import { clearCart } from "@/features/cart/cartSlice";
import { notify } from "@/components/ui/Toast";
import Container from "@/components/layout/Container";
import { EASE_EDITORIAL } from "@/components/animations/motionPresets";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", to: "/", end: true },
  { label: "Collection", to: "/collection" },
  { label: "Women", to: "/collection?category=Women", matchQuery: "Women" },
  { label: "Men", to: "/collection?category=Men", matchQuery: "Men" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const totalQuantity = useSelector((state) => state.cart.totalQuantity);
  const token = useSelector((state) => state.auth.token);

  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);

  const searchParams = new URLSearchParams(location.search);
  const activeCategory = searchParams.get("category");

  const isNavItemActive = (item) => {
    if (item.matchQuery) {
      return location.pathname === "/collection" && activeCategory === item.matchQuery;
    }
    if (item.to === "/collection") {
      return location.pathname === "/collection" && !activeCategory;
    }
    if (item.end) {
      return location.pathname === "/";
    }
    return location.pathname.toLowerCase() === item.to.toLowerCase();
  };

  const handleSearchClick = () => {
    dispatch(toggleSearch());
  };

  const handleLogoutClick = () => {
    dispatch(clearToken());
    dispatch(clearCart());
    setIsDropdownOpen(false);
    setIsNavOpen(false);
    navigate("/login");
    notify.info("You have been logged out.");
  };

  const handleAccountClick = () => {
    if (!token) {
      navigate("/login");
    } else {
      setIsDropdownOpen((prev) => !prev);
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        setIsNavOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setIsNavOpen(false);
    setIsDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isNavOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isNavOpen]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b transition-colors duration-200",
          scrolled
            ? "border-border bg-background/95 backdrop-blur-[4px]"
            : "border-transparent bg-background"
        )}
      >
        <Container className="flex h-16 sm:h-[72px] items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-foreground"
            aria-label="Runway Era home"
          >
            <img
              src={assets.logo4}
              alt="Runway Era"
              className="h-9 sm:h-11 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {NAV_LINKS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={cn(
                    "relative py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-200",
                    active
                      ? "text-foreground"
                      : "text-foreground-muted hover:text-foreground"
                  )}
                >
                  {item.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ duration: 0.24, ease: EASE_EDITORIAL }}
                      className="absolute right-0 bottom-0 left-0 h-[1.5px] bg-foreground"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label="Search products"
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.6} />
            </button>

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={handleAccountClick}
                aria-label={token ? "Account menu" : "Sign in"}
                aria-expanded={token ? isDropdownOpen : undefined}
                aria-haspopup={token ? "menu" : undefined}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-foreground transition-colors hover:bg-surface-muted cursor-pointer"
              >
                <User className="h-[18px] w-[18px]" strokeWidth={1.6} />
              </button>

              <AnimatePresence>
                {token && isDropdownOpen && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16, ease: EASE_EDITORIAL }}
                    className="absolute right-0 mt-2 w-44 rounded-[2px] border border-border bg-background py-1.5 shadow-editorial-hover"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setIsDropdownOpen(false);
                        navigate("/orders");
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs uppercase tracking-[0.08em] text-foreground-muted transition-colors hover:bg-surface-muted hover:text-foreground cursor-pointer"
                    >
                      <Package className="h-3.5 w-3.5" strokeWidth={1.6} />
                      My Orders
                    </button>
                    <div className="my-1 h-px bg-border" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogoutClick}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-xs uppercase tracking-[0.08em] text-foreground-muted transition-colors hover:bg-surface-muted hover:text-danger cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                      Logout
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/cart"
              aria-label={`Shopping bag with ${totalQuantity} items`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-foreground transition-colors hover:bg-surface-muted"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.6} />
              {totalQuantity > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-4 min-w-4 items-center justify-center rounded-[2px] bg-primary px-1 text-[9px] font-medium leading-none text-primary-foreground">
                  {totalQuantity > 99 ? "99+" : totalQuantity}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setIsNavOpen(true)}
              aria-label="Open menu"
              aria-expanded={isNavOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-foreground transition-colors hover:bg-surface-muted md:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.6} />
            </button>
          </div>
        </Container>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isNavOpen && (
          <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/40"
              onClick={() => setIsNavOpen(false)}
              aria-hidden="true"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.28, ease: EASE_EDITORIAL }}
              className="fixed top-0 right-0 bottom-0 flex w-[min(86vw,340px)] flex-col border-l border-border bg-background shadow-editorial-modal"
            >
              <div className="flex h-16 items-center justify-between border-b border-border px-5">
                <span className="font-display text-lg text-foreground">Runway Era</span>
                <button
                  type="button"
                  onClick={() => setIsNavOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] text-foreground hover:bg-surface-muted cursor-pointer"
                >
                  <X className="h-5 w-5" strokeWidth={1.6} />
                </button>
              </div>

              <nav aria-label="Mobile navigation" className="flex-1 overflow-y-auto px-5 py-4">
                <ul className="divide-y divide-border">
                  {NAV_LINKS.map((item) => {
                    const active = isNavItemActive(item);
                    return (
                      <li key={item.label}>
                        <NavLink
                          to={item.to}
                          onClick={() => setIsNavOpen(false)}
                          className={cn(
                            "flex items-center justify-between py-3.5 text-xs uppercase tracking-[0.14em] transition-colors",
                            active
                              ? "font-semibold text-foreground"
                              : "text-foreground-muted hover:text-foreground"
                          )}
                        >
                          {item.label}
                          <ChevronRight className="h-4 w-4 text-foreground-subtle" strokeWidth={1.4} />
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-6 border-t border-border pt-5 flex flex-col gap-2.5">
                  <Link
                    to="/cart"
                    onClick={() => setIsNavOpen(false)}
                    className="flex items-center justify-between rounded-[2px] border border-border px-4 py-3 text-xs uppercase tracking-[0.1em] text-foreground hover:border-border-strong"
                  >
                    <span className="flex items-center gap-2">
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.6} />
                      Shopping Bag
                    </span>
                    <span className="font-medium">{totalQuantity}</span>
                  </Link>

                  {token ? (
                    <>
                      <Link
                        to="/orders"
                        onClick={() => setIsNavOpen(false)}
                        className="flex items-center gap-2 rounded-[2px] border border-border px-4 py-3 text-xs uppercase tracking-[0.1em] text-foreground hover:border-border-strong"
                      >
                        <Package className="h-4 w-4" strokeWidth={1.6} />
                        My Orders
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogoutClick}
                        className="flex items-center gap-2 rounded-[2px] border border-border px-4 py-3 text-left text-xs uppercase tracking-[0.1em] text-danger hover:border-danger cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={1.6} />
                        Logout
                      </button>
                    </>
                  ) : (
                    <Link
                      to="/login"
                      onClick={() => setIsNavOpen(false)}
                      className="flex items-center justify-center rounded-[2px] bg-primary px-4 py-3 text-xs font-medium uppercase tracking-[0.12em] text-primary-foreground hover:bg-neutral-800"
                    >
                      Sign In / Register
                    </Link>
                  )}
                </div>
              </nav>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Navbar;
