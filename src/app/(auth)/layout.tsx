import type { ReactNode } from "react";
import { Container } from "@/components/ui/container";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Container className="flex min-h-[60vh] items-center justify-center py-12">
      <div className="w-full max-w-md">{children}</div>
    </Container>
  );
}
