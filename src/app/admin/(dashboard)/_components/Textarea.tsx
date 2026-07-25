export default function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className="w-full bg-background/50 border border-border/60 px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-accent/60 placeholder:text-muted/60 min-h-[80px]" />;
}
