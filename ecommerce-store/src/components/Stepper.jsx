import { Check } from "lucide-react";

export default function Stepper({ steps, currentStep }) {
  return (
    <div className="mb-8 flex items-center">
      {steps.map((step, i) => {
        const stepNumber = i + 1;
        const isDone = stepNumber < currentStep;
        const isActive = stepNumber === currentStep;
        return (
          <div key={step} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                  isDone
                    ? "bg-emerald-500 text-white"
                    : isActive
                    ? "bg-brand-600 text-white"
                    : "bg-neutral-200 text-neutral-500 dark:bg-neutral-800"
                }`}
              >
                {isDone ? <Check size={14} /> : stepNumber}
              </div>
              <span className={`hidden text-xs sm:block ${isActive ? "font-medium" : "text-neutral-400"}`}>{step}</span>
            </div>
            {stepNumber < steps.length && (
              <div className={`mx-2 h-0.5 flex-1 ${isDone ? "bg-emerald-500" : "bg-neutral-200 dark:bg-neutral-800"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}
