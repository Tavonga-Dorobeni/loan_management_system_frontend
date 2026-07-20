import * as React from "react";
import { cn } from "@/lib/utils";

export type FileInputProps = React.InputHTMLAttributes<HTMLInputElement>;

/**
 * Styled `<input type="file">`. The native file-picker button is restyled via
 * the `file:` pseudo-element into a bordered secondary button, with the chosen
 * filename shown beside it — so it reads as an intentional field rather than a
 * bare browser control. Drop-in for the props of a native file input
 * (`onChange`, `accept`, `disabled`, `id`, `aria-*`).
 */
export const FileInput = React.forwardRef<HTMLInputElement, FileInputProps>(
  ({ className, ...props }, ref) => (
    <input
      type="file"
      ref={ref}
      className={cn(
        "block w-full cursor-pointer rounded-md border border-input bg-background text-sm text-muted-foreground ring-offset-background",
        "file:mr-3 file:cursor-pointer file:border-0 file:border-r file:border-input file:bg-muted file:px-4 file:py-2.5 file:text-sm file:font-medium file:text-foreground",
        "hover:file:bg-accent hover:file:text-accent-foreground",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  ),
);
FileInput.displayName = "FileInput";
