import { ReactNode } from "react";
import Link from "next/link";
import { ArcanumLogo } from "@/components/brand/LumenMascot";
import { ThemeToggle, SoundToggle } from "@/components/ui/Toggles";

interface HeaderProps {
  children?: ReactNode;
  showControls?: boolean;
}

export function Header({ children, showControls = true }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-arcanum-border/50 bg-arcanum-bg/80 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <ArcanumLogo />
        </Link>
        <div className="flex items-center gap-2">
          {children}
          {showControls && (
            <>
              <SoundToggle />
              <ThemeToggle />
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-arcanum-border/50 mt-auto">
      <div className="mx-auto max-w-5xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-arcanum-muted">
        <p>&copy; {new Date().getFullYear()} Arcanum. All rights reserved.</p>
        <div className="flex gap-6">
          <Link href="/how-to-play" className="hover:text-arcanum-text transition-colors">
            How to Play
          </Link>
          <Link href="/credits" className="hover:text-arcanum-text transition-colors">
            Credits
          </Link>
          <Link href="/privacy" className="hover:text-arcanum-text transition-colors">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
