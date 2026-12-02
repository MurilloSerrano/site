import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormField({
  id,
  label,
  error,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; label: string; error?: string[] }) {
  const errorId = `${id}-error`;
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} aria-invalid={Boolean(error?.length)} aria-describedby={error?.length ? errorId : undefined} {...props} />
      {error?.length ? (
        <p id={errorId} className="text-xs text-destructive">
          {error[0]}
        </p>
      ) : null}
    </div>
  );
}

export function FormMessage({ status, message }: { status: "idle" | "error" | "success"; message?: string }) {
  if (!message || status === "idle") return null;
  return (
    <div
      role={status === "error" ? "alert" : "status"}
      className={
        status === "error"
          ? "rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
          : "rounded-lg border border-success/25 bg-success/10 px-3 py-2.5 text-sm text-success"
      }
    >
      {message}
    </div>
  );
}
