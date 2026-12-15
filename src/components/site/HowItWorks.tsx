import { steps } from "@/content/site";

export function HowItWorks() {
  return (
    <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
      {steps.map((step, i) => (
        <li key={step.title} className="reveal rounded-2xl border border-border bg-card p-6 transition-shadow duration-300 hover:shadow-soft">
          <span className="font-display text-3xl font-medium text-magenta">
            {String(i + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-3 text-lg font-medium text-primary">{step.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
