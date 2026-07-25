import { Input } from "@/components/ui/Input";

export default function AdminInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <Input {...props} className="w-full bg-background/50 border border-border/60 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent/60 placeholder:text-muted/60" />;
}
