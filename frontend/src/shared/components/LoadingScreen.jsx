import { LoaderCircle } from "lucide-react";

export default function LoadingScreen() {
  return (
    <main className="grid min-h-screen place-content-center justify-items-center gap-4 bg-paper text-cobalt">
      <LoaderCircle className="animate-spin-slow" size={26} />
      <span className="text-sm text-muted">Opening your vault…</span>
    </main>
  );
}
