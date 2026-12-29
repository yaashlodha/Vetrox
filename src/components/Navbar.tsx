import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";

const navItems = [
  { name: "Vision", href: "#vision" },
  { name: "Process", href: "#process" },
  { name: "Solution", href: "#solution" },
  { name: "Leadership", href: "#leadership" },
];

function scrollToSection(href: string) {
  const target = document.querySelector(href);
  if (target) {
    const headerOffset = 100;
    const elementPosition = target.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: "smooth",
    });
  }
}

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [mobileMenuOpen]);

  return (
    <motion.nav
      ref={navRef}
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className={`fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-[100] w-[95%] md:w-max max-w-7xl px-4 md:px-6 lg:px-8 py-1 md:py-2 backdrop-blur-lg rounded-full border flex items-center justify-between md:justify-center gap-3 md:gap-6 lg:gap-8 transition-colors duration-500 ${
        isScrolled || mobileMenuOpen
          ? "bg-white/95 border-primary/10 shadow-[0_20px_50px_rgba(0,0,0,0.15)]"
          : "bg-white/20 border-white/10 shadow-none"
      }`}
    >
      <a
        href="#"
        className="flex items-center gap-2 md:gap-3 shrink-0 cursor-pointer"
        onClick={(e) => {
          e.preventDefault();
          setMobileMenuOpen(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      >
        <img
          src="/media/vetrox-logo.webp"
          alt="Vetrox Logo"
          className="w-10 h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 object-contain"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
        <span
          className={`font-sans font-black text-base md:text-lg lg:text-xl tracking-tighter leading-none transition-colors duration-500 ${
            isScrolled || mobileMenuOpen ? "text-primary" : "text-white"
          }`}
        >
          VETROX
        </span>
      </a>

      <div
        className={`hidden md:block w-px h-6 transition-colors duration-500 ${
          isScrolled ? "bg-primary/10" : "bg-white/20"
        }`}
      />

      <div className="hidden md:flex items-center gap-4 lg:gap-8">
        {navItems.map((item) => (
          <a
            key={item.name}
            href={item.href}
            className={`text-[10px] lg:text-sm font-semibold tracking-widest uppercase transition-all duration-300 hover:scale-105 whitespace-nowrap ${
              isScrolled
                ? "text-primary/70 hover:text-primary"
                : "text-white/90 hover:text-white"
            }`}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection(item.href);
            }}
          >
            {item.name}
          </a>
        ))}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            setMobileMenuOpen(false);
            scrollToSection("#contact");
          }}
          className={`font-semibold text-[10px] md:text-xs lg:text-sm tracking-widest uppercase hover:opacity-70 transition-colors duration-500 leading-none ${
            isScrolled || mobileMenuOpen ? "text-primary" : "text-white"
          }`}
        >
          Contact
        </a>

        <button
          type="button"
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className={`md:hidden p-1.5 rounded-full transition-colors ${
            isScrolled || mobileMenuOpen
              ? "text-primary hover:bg-primary/10"
              : "text-white hover:bg-white/10"
          }`}
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="md:hidden absolute top-[calc(100%+0.5rem)] left-0 right-0 bg-white/95 backdrop-blur-lg border border-primary/10 rounded-2xl shadow-xl p-3 flex flex-col gap-1"
          >
            {navItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  scrollToSection(item.href);
                }}
                className="px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-widest text-primary/80 hover:text-primary hover:bg-primary/5 transition-colors"
              >
                {item.name}
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
