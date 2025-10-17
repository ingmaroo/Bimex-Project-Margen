import * as React from "react";
import { cn } from "./cn";

export function Tabs({ defaultValue, children, className }: any) {
  const [value, setValue] = React.useState(defaultValue);
  const ctx = React.useMemo(() => ({ value, setValue }), [value]);
  return (
    <div className={cn("w-full", className)}>
      <TabsContext.Provider value={ctx}>{children}</TabsContext.Provider>
    </div>
  );
}

const TabsContext = React.createContext<{ value: string; setValue: (v: string) => void } | null>(null);
function useTabs() {
  const ctx = React.useContext(TabsContext);
  if (!ctx) throw new Error("Tabs context missing");
  return ctx;
}

export function TabsList({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("inline-flex rounded-md bg-gray-100 p-1", className)} {...props} />;
}
export function TabsTrigger({
  value,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { value: string }) {
  const { value: v, setValue } = useTabs();
  const active = v === value;
  return (
    <button
      data-state={active ? "active" : "inactive"}
      className={cn(
        "px-3 py-2 text-sm rounded-md transition",
        active ? "bg-white shadow font-semibold" : "opacity-70 hover:opacity-100",
        className
      )}
      onClick={() => setValue(value)}
      {...props}
    />
  );
}
export function TabsContent({ value, className, ...props }: React.HTMLAttributes<HTMLDivElement> & { value: string }) {
  const { value: v } = useTabs();
  if (v !== value) return null;
  return <div className={cn("", className)} {...props} />;
}
