import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { contact } from "@/content/site";

export function ContactDetails() {
  const rows = [
    { icon: MapPin, label: "Farm", value: "Nashik, Maharashtra", href: undefined },
    {
      icon: Phone,
      label: "Phone",
      value: contact.phone ?? "Number to be added",
      href: contact.phone ? `tel:${contact.phone.replace(/\s/g, "")}` : undefined,
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      value: contact.whatsapp ? "Chat with the farm" : "Number to be added",
      href: contact.whatsapp ? `https://wa.me/${contact.whatsapp}` : undefined,
    },
    {
      icon: Mail,
      label: "Email",
      value: contact.email ?? "Email to be added",
      href: contact.email ? `mailto:${contact.email}` : undefined,
    },
  ];

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {rows.map(({ icon: Icon, label, value, href }) => (
        <li key={label} className="rounded-2xl border border-border bg-card p-6">
          <span className="flex size-10 items-center justify-center rounded-full bg-accent text-primary">
            <Icon className="size-4" />
          </span>
          <p className="mt-4 text-sm text-muted-foreground">{label}</p>
          {href ? (
            <a
              href={href}
              className="mt-1 block font-semibold break-words text-primary hover:underline"
            >
              {value}
            </a>
          ) : (
            <p className="mt-1 font-semibold text-foreground">{value}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
