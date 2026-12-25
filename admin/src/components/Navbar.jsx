import { Link } from "react-router-dom";
import { LogOut } from "lucide-react";
import { assets } from "../assets/paths";

function Navbar({ setToken }) {
  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/95 backdrop-blur-[4px]">
      <div className="flex h-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="Runway Era Admin Home" className="flex items-center">
            <img src={assets.logo} alt="Runway Era" className="h-9 sm:h-10 w-auto object-contain" />
          </Link>
          <span className="hidden sm:inline-flex items-center rounded-[2px] border border-border bg-accent-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-accent">
            Admin Studio
          </span>
        </div>

        <button
          type="button"
          onClick={() => setToken("")}
          className="inline-flex items-center gap-2 rounded-[2px] border border-border-strong bg-background px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:bg-primary hover:text-primary-foreground cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.7} />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}

export default Navbar;
