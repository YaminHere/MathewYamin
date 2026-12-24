"use client";

import { usePathname } from "next/navigation";

export function LayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const isCanvasPage =
    pathname === "/showcase" ||
    pathname === "/figma-test";

  const isProjectPage =
    pathname.startsWith("/showcase/") &&
    pathname !== "/showcase";

  // On the root landing page, skip header for a clean full-width CTA
  const isRootLanding = pathname === "/";
  const isAboutPage = pathname === "/about";
  const isResumePage = pathname === "/resume";

  if (
    isCanvasPage ||
    isProjectPage ||
    isRootLanding ||
    isAboutPage ||
    isResumePage
  ) {
    return <>{children}</>;
  }

  return (
    <div className="relative mx-auto w-full max-w-screen-md flex-1 px-4 pt-20">
      {children}
    </div>
  );
}