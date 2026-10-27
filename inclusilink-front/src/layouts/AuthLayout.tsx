import type { ReactNode } from "react";
import { Logo } from "../components/Logo";
import { SimpleFooter } from "../components/SimpleFooter";
import type { Page } from "../types";

export const AuthLayout = ({
  go,
  panel,
  children,
}: {
  go: (p: Page) => void;
  panel: ReactNode;
  children: ReactNode;
}) => (
  <div className="min-h-screen flex flex-col bg-white">
    <header className="border-b border-line h-24 flex items-center justify-center">
      <Logo onClick={() => go("home")} size="lg" />
    </header>
    <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12 grid md:grid-cols-2 gap-16 items-center">
      {panel}
      <div className="w-full max-w-md">{children}</div>
    </main>
    <SimpleFooter />
  </div>
);
