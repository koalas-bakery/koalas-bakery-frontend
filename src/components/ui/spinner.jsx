import { cn } from "cn";
import { Loader } from "lucide-react";

function Spinner({ className, ...props }) {
  return (
    <Loader
      strokeWidth={1.7}
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
