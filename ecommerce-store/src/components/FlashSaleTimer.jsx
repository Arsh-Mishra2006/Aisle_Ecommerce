import { useEffect, useState } from "react";

function getEndOfDay() {
  const end = new Date();
  end.setHours(23, 59, 59, 999);
  return end;
}

function getTimeParts(target) {
  const diff = Math.max(0, target.getTime() - Date.now());
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { hours, minutes, seconds };
}

export default function FlashSaleTimer() {
  const [target] = useState(getEndOfDay);
  const [parts, setParts] = useState(() => getTimeParts(target));

  useEffect(() => {
    const id = setInterval(() => setParts(getTimeParts(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  return (
    <div className="flex items-center gap-2 font-mono text-sm">
      {["hours", "minutes", "seconds"].map((key, i) => (
        <span key={key} className="flex items-center gap-2">
          <span className="rounded-lg bg-white/15 px-2.5 py-1.5 font-semibold tabular-nums">
            {String(parts[key]).padStart(2, "0")}
          </span>
          {i < 2 && <span className="opacity-60">:</span>}
        </span>
      ))}
    </div>
  );
}
