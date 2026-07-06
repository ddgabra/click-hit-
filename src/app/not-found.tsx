import Link from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-arcanum-bg flex flex-col items-center justify-center p-4 text-center">
      <h1 className="font-display text-4xl font-bold text-gradient mb-4">404</h1>
      <p className="text-arcanum-muted mb-8">
        The oracle cannot divine this page.
      </p>
      <Link href="/">
        <Button>Return Home</Button>
      </Link>
    </div>
  );
}
