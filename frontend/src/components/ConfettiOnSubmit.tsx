import { useEffect, useState } from "react";
import Confetti from "react-confetti";
import { CheckCircle2 } from "lucide-react";

import { Button } from "./ui/button";

export function ConfettiOnSubmit({
  active,
  name,
  onDone,
}: {
  active: boolean;
  name?: string;
  onDone: () => void;
}) {
  const [size, setSize] = useState({ width: 1024, height: 768 });

  useEffect(() => {
    function update() {
      setSize({
        width: Math.max(window.innerWidth, document.documentElement.scrollWidth),
        height: Math.max(window.innerHeight, document.documentElement.scrollHeight),
      });
    }
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update);
    };
  }, []);

  if (!active) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="success-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/30 px-4 py-6"
    >
      <Confetti
        width={size.width}
        height={size.height}
        recycle={false}
        numberOfPieces={420}
        gravity={0.18}
        className="pointer-events-none fixed left-0 top-0"
      />
      <div className="relative w-full max-w-md rounded-md border border-neutral-200 bg-white p-6 text-center shadow-xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <h2 id="success-title" className="mt-4 text-2xl font-semibold text-ink">
          {name ? `Thanks, ${name}.` : "Thanks."}
        </h2>
        <p className="mt-2 text-sm text-neutral-600">
          Your response has been saved. The results are updated for everyone with this link.
        </p>
        <Button type="button" size="lg" className="mt-5 w-full" onClick={onDone} autoFocus>
          View results
        </Button>
      </div>
    </div>
  );
}
