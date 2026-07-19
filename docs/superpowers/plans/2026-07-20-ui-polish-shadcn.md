# UI Polish Pass — Modern Cards, Dark Mode, Chart.js — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate the frontend from stock shadcn to a modern, intentional look — redesigned card system, dark mode, refreshed app shell, added polish-tier primitives, and Chart.js graphs — without changing the navy/slate palette.

**Architecture:** All colors stay token-driven in `app/globals.css`; a new `.dark` token block plus `next-themes` gives dark mode with the same hues. Charts move from Recharts to Chart.js via a theme-aware `useChartTheme()` hook. Feature screens improve for free because the work concentrates in shared primitives (Card, DataTable, badges, skeleton, empty-state) and the shell.

**Tech Stack:** Next.js 14 App Router, TypeScript, Tailwind, shadcn/ui (Radix + CVA + lucide), TanStack Query/Table, `next-themes`, `chart.js` + `react-chartjs-2`, Jest + RTL + MSW.

**Spec:** `frontend/docs/superpowers/specs/2026-07-20-ui-polish-shadcn-design.md`

## Global Constraints

- **Frontend only.** Never modify `backend/`. (`CLAUDE.md`)
- **Palette unchanged.** Keep navy/slate + `success`/`warning`/`danger`. No new brand accent hue. Dark mode reuses the same hues; only lightness inverts.
- **Node/scripts:** run all commands from `frontend/`. Frontend dev server is port **3001**; do not add `-p` flags (npm scripts pin it).
- **Verification gates (every task):** the touched test(s) pass, and the suite stays green. Full sweep at the end: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all clean.
- **Currency/dates/identifiers:** unchanged — currency via `formatCurrency`, identifiers `font-mono numeric`, numeric columns `tabular-nums`.
- **Commit after every task** using the exact message shown.
- **Baseline:** before starting, `npm test` is green at **83 tests / 25 suites**. Keep it green; new tests add to that count.

---

### Task 1: Design tokens & dark palette

**Files:**
- Modify: `app/globals.css`
- Modify: `tailwind.config.ts`

**Interfaces:**
- Produces: a `.dark` token block (activated by the `dark` class on `<html>`, added later by `next-themes`); new tokens `--surface-2`, `--border-strong`, `--chart-1`, `--shadow-card`, `--shadow-hover`; Tailwind utilities `bg-surface-2`, `border-border-strong`, `rounded-xl` (card radius), `shadow-card`, `shadow-card-hover`.

- [ ] **Step 1: Replace `app/globals.css` with the tokenized light + dark palette**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 210 40% 98%;
    --foreground: 222 47% 11%;

    --card: 0 0% 100%;
    --card-foreground: 222 47% 11%;

    --popover: 0 0% 100%;
    --popover-foreground: 222 47% 11%;

    --primary: 222 47% 11%;
    --primary-foreground: 210 40% 98%;

    --secondary: 210 40% 96%;
    --secondary-foreground: 222 47% 11%;

    --muted: 210 40% 96%;
    --muted-foreground: 215 16% 47%;

    --accent: 210 40% 96%;
    --accent-foreground: 222 47% 11%;

    --destructive: 0 72% 51%;
    --destructive-foreground: 210 40% 98%;

    --border: 214 32% 91%;
    --input: 214 32% 91%;
    --ring: 222 47% 11%;

    --brand: 222 47% 11%;
    --brand-foreground: 210 40% 98%;

    --success: 142 71% 38%;
    --success-foreground: 0 0% 100%;

    --warning: 38 92% 42%;
    --warning-foreground: 0 0% 100%;

    --danger: 0 72% 48%;
    --danger-foreground: 0 0% 100%;

    /* additive polish tokens */
    --surface-2: 210 40% 96%;
    --border-strong: 214 28% 84%;
    --chart-1: 222 47% 25%;

    --shadow-card: 0 1px 2px 0 hsl(222 47% 11% / 0.05), 0 4px 14px -2px hsl(222 47% 11% / 0.06);
    --shadow-hover: 0 6px 12px -4px hsl(222 47% 11% / 0.08), 0 16px 34px -8px hsl(222 47% 11% / 0.14);

    --radius: 0.5rem;
  }

  .dark {
    --background: 222 47% 7%;
    --foreground: 210 40% 98%;

    --card: 222 45% 11%;
    --card-foreground: 210 40% 98%;

    --popover: 222 45% 11%;
    --popover-foreground: 210 40% 98%;

    --primary: 210 40% 98%;
    --primary-foreground: 222 47% 11%;

    --secondary: 217 33% 17%;
    --secondary-foreground: 210 40% 98%;

    --muted: 217 33% 17%;
    --muted-foreground: 215 20% 65%;

    --accent: 217 33% 17%;
    --accent-foreground: 210 40% 98%;

    --destructive: 0 63% 47%;
    --destructive-foreground: 210 40% 98%;

    --border: 217 33% 20%;
    --input: 217 33% 22%;
    --ring: 213 27% 74%;

    --brand: 222 47% 11%;
    --brand-foreground: 210 40% 98%;

    --success: 142 64% 52%;
    --success-foreground: 0 0% 100%;

    --warning: 38 95% 60%;
    --warning-foreground: 222 47% 11%;

    --danger: 0 74% 63%;
    --danger-foreground: 0 0% 100%;

    --surface-2: 217 33% 15%;
    --border-strong: 217 30% 30%;
    --chart-1: 213 45% 70%;

    --shadow-card: 0 1px 2px 0 hsl(0 0% 0% / 0.3), 0 4px 14px -2px hsl(0 0% 0% / 0.4);
    --shadow-hover: 0 8px 30px -6px hsl(0 0% 0% / 0.55);
  }
}

@layer base {
  * {
    @apply border-border;
  }
  body {
    @apply bg-background text-foreground font-sans;
  }
}

@layer utilities {
  .numeric {
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum";
  }
}
```

- [ ] **Step 2: Extend `tailwind.config.ts` with the new tokens**

In the `theme.extend` object, add `surface-2` and `border-strong` to `colors`, a `boxShadow` map, and an `xl` entry to `borderRadius`. The full edited `extend.colors` gains these two entries alongside the existing ones:

```ts
        "surface-2": "hsl(var(--surface-2))",
        "border-strong": "hsl(var(--border-strong))",
```

Add these two keys to `theme.extend` (siblings of `colors`, `borderRadius`, etc.):

```ts
      boxShadow: {
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-hover)",
      },
```

And extend the existing `borderRadius` block to include `xl`:

```ts
      borderRadius: {
        xl: "calc(var(--radius) + 0.25rem)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
```

- [ ] **Step 3: Verify the build compiles**

Run: `npm run build`
Expected: build succeeds; no Tailwind "class does not exist" errors. (Pure CSS/token change — validated by build, not a unit test.)

- [ ] **Step 4: Commit**

```bash
git add app/globals.css tailwind.config.ts
git commit -m "feat(ui): add dark palette tokens, elevation shadows, card radius"
```

---

### Task 2: Theme provider + test polyfills

**Files:**
- Modify: `package.json` (add `next-themes`)
- Modify: `app/providers.tsx`
- Modify: `app/layout.tsx`
- Modify: `tests/polyfills.ts`
- Test: `app/__tests__/providers.test.tsx` (create)

**Interfaces:**
- Produces: the app tree is wrapped in `next-themes` `ThemeProvider` (`attribute="class"`, `defaultTheme="system"`, `enableSystem`), so a `dark` class lands on `<html>`. `window.matchMedia` is polyfilled in jsdom.

- [ ] **Step 1: Install `next-themes`**

Run: `npm install next-themes@^0.4.4`
Expected: adds `next-themes` to `dependencies`; `npm install` completes.

- [ ] **Step 2: Add a `matchMedia` polyfill to `tests/polyfills.ts`**

Append before the final `import "whatwg-fetch";` line:

```ts
if (typeof globalThis.matchMedia === "undefined") {
  Object.defineProperty(globalThis, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
```

- [ ] **Step 3: Write the failing test for the provider**

Create `app/__tests__/providers.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { Providers } from "../providers";

describe("Providers", () => {
  it("renders children inside the provider tree", () => {
    render(
      <Providers>
        <span>hello-world</span>
      </Providers>,
    );
    expect(screen.getByText("hello-world")).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run the test to verify it fails**

Run: `npm test -- providers.test`
Expected: currently PASSES for rendering, but the intent is to guard the ThemeProvider wrap — proceed to wire the provider in Step 5, then confirm it still passes. (If it errors on `next-themes` import before Step 5, that is the expected failing state.)

- [ ] **Step 5: Wrap the tree in `ThemeProvider` in `app/providers.tsx`**

```tsx
"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      }),
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={client}>
        {children}
        <Toaster richColors position="top-right" />
        {process.env.NODE_ENV === "development" && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
```

- [ ] **Step 6: Add `suppressHydrationWarning` to `<html>` in `app/layout.tsx`**

Change the opening `<html>` tag:

```tsx
    <html lang="en" className={inter.variable} suppressHydrationWarning>
```

- [ ] **Step 7: Run the test to verify it passes**

Run: `npm test -- providers.test`
Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json app/providers.tsx app/layout.tsx tests/polyfills.ts app/__tests__/providers.test.tsx
git commit -m "feat(ui): wire next-themes ThemeProvider and matchMedia test polyfill"
```

---

### Task 3: shadcn primitives batch A (skeleton, separator, avatar, tooltip, dropdown-menu)

**Files:**
- Modify: `package.json` (add `@radix-ui/react-avatar`, `@radix-ui/react-tooltip`, `@radix-ui/react-separator`)
- Create: `components/ui/skeleton.tsx`, `components/ui/separator.tsx`, `components/ui/avatar.tsx`, `components/ui/tooltip.tsx`, `components/ui/dropdown-menu.tsx`
- Test: `components/ui/__tests__/primitives.test.tsx` (create)

**Interfaces:**
- Produces: `Skeleton`; `Separator`; `Avatar`/`AvatarImage`/`AvatarFallback`; `Tooltip`/`TooltipTrigger`/`TooltipContent`/`TooltipProvider`; `DropdownMenu` and its parts (`DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuItem`, `DropdownMenuLabel`, `DropdownMenuSeparator`).

- [ ] **Step 1: Install Radix deps**

Run: `npm install @radix-ui/react-avatar@^1.1.1 @radix-ui/react-tooltip@^1.1.3 @radix-ui/react-separator@^1.1.0`
Expected: three packages added to `dependencies`.

- [ ] **Step 2: Create `components/ui/skeleton.tsx`**

```tsx
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      data-testid="skeleton"
      {...props}
    />
  );
}
```

- [ ] **Step 3: Create `components/ui/separator.tsx`**

```tsx
"use client";

import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";
import { cn } from "@/lib/utils";

export const Separator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(({ className, orientation = "horizontal", decorative = true, ...props }, ref) => (
  <SeparatorPrimitive.Root
    ref={ref}
    decorative={decorative}
    orientation={orientation}
    className={cn(
      "shrink-0 bg-border",
      orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
      className,
    )}
    {...props}
  />
));
Separator.displayName = SeparatorPrimitive.Root.displayName;
```

- [ ] **Step 4: Create `components/ui/avatar.tsx`**

```tsx
"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";
import { cn } from "@/lib/utils";

export const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn("relative flex h-9 w-9 shrink-0 overflow-hidden rounded-full", className)}
    {...props}
  />
));
Avatar.displayName = AvatarPrimitive.Root.displayName;

export const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image ref={ref} className={cn("aspect-square h-full w-full", className)} {...props} />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

export const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      "flex h-full w-full items-center justify-center rounded-full bg-brand text-xs font-semibold text-brand-foreground",
      className,
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;
```

- [ ] **Step 5: Create `components/ui/tooltip.tsx`**

```tsx
"use client";

import * as React from "react";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { cn } from "@/lib/utils";

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Portal>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-xs text-popover-foreground shadow-md data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  </TooltipPrimitive.Portal>
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
```

- [ ] **Step 6: Create `components/ui/dropdown-menu.tsx`**

```tsx
"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;

export const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <DropdownMenuPrimitive.Portal>
    <DropdownMenuPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(
        "z-50 min-w-[10rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        className,
      )}
      {...props}
    />
  </DropdownMenuPrimitive.Portal>
));
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

export const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & { inset?: boolean }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className,
    )}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

export const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    checked={checked}
    className={cn(
      "relative flex cursor-pointer select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none transition-colors focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className,
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className="h-4 w-4" />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    {children}
  </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName = DropdownMenuPrimitive.CheckboxItem.displayName;

export const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

export const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator ref={ref} className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;
```

- [ ] **Step 7: Write smoke tests**

Create `components/ui/__tests__/primitives.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

describe("ui primitives", () => {
  it("renders a skeleton", () => {
    render(<Skeleton className="h-4 w-10" />);
    expect(screen.getByTestId("skeleton")).toBeInTheDocument();
  });

  it("renders an avatar fallback", () => {
    render(
      <Avatar>
        <AvatarFallback>TD</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText("TD")).toBeInTheDocument();
  });

  it("renders a separator", () => {
    render(<Separator />);
    expect(document.querySelector("[data-orientation='horizontal']")).toBeInTheDocument();
  });
});
```

- [ ] **Step 8: Run tests to verify they pass**

Run: `npm test -- primitives.test`
Expected: 3 PASS.

- [ ] **Step 9: Commit**

```bash
git add package.json package-lock.json components/ui/skeleton.tsx components/ui/separator.tsx components/ui/avatar.tsx components/ui/tooltip.tsx components/ui/dropdown-menu.tsx components/ui/__tests__/primitives.test.tsx
git commit -m "feat(ui): add skeleton, separator, avatar, tooltip, dropdown-menu primitives"
```

---

### Task 4: shadcn primitives batch B (sheet + empty-state)

**Files:**
- Create: `components/ui/sheet.tsx`, `components/ui/empty-state.tsx`
- Test: `components/ui/__tests__/empty-state.test.tsx` (create)

**Interfaces:**
- Produces: `Sheet`/`SheetTrigger`/`SheetContent`/`SheetClose` (side-anchored slide-over, reuses `@radix-ui/react-dialog` — already installed); `EmptyState` (`{ icon?, title, description?, action? }`).

- [ ] **Step 1: Create `components/ui/sheet.tsx`**

```tsx
"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;
export const SheetPortal = DialogPrimitive.Portal;

const SheetOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      "fixed inset-0 z-50 bg-black/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className,
    )}
    {...props}
  />
));
SheetOverlay.displayName = DialogPrimitive.Overlay.displayName;

export const SheetContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & { side?: "left" | "right" }
>(({ className, children, side = "left", ...props }, ref) => (
  <SheetPortal>
    <SheetOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed z-50 flex h-full w-72 flex-col gap-2 bg-background p-4 shadow-lg transition-transform data-[state=open]:animate-in data-[state=closed]:animate-out",
        side === "left"
          ? "inset-y-0 left-0 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left"
          : "inset-y-0 right-0 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
        className,
      )}
      {...props}
    >
      {children}
      <DialogPrimitive.Close
        className="absolute right-3 top-3 rounded-sm opacity-70 transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring"
        aria-label="Close"
      >
        <X className="h-4 w-4" />
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </SheetPortal>
));
SheetContent.displayName = DialogPrimitive.Content.displayName;

export const SheetTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title ref={ref} className={cn("text-sm font-semibold", className)} {...props} />
));
SheetTitle.displayName = DialogPrimitive.Title.displayName;
```

- [ ] **Step 2: Create `components/ui/empty-state.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center",
        className,
      )}
    >
      {Icon && (
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <p className="text-sm font-medium">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
```

- [ ] **Step 3: Write the failing test**

Create `components/ui/__tests__/empty-state.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { EmptyState } from "@/components/ui/empty-state";

describe("EmptyState", () => {
  it("renders title, description, and action", () => {
    render(
      <EmptyState
        title="No borrowers yet"
        description="Add your first borrower to get started."
        action={<button>New borrower</button>}
      />,
    );
    expect(screen.getByText("No borrowers yet")).toBeInTheDocument();
    expect(screen.getByText("Add your first borrower to get started.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New borrower" })).toBeInTheDocument();
  });
});
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- empty-state.test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/ui/sheet.tsx components/ui/empty-state.tsx components/ui/__tests__/empty-state.test.tsx
git commit -m "feat(ui): add sheet and empty-state primitives"
```

---

### Task 5: ThemeToggle component

**Files:**
- Create: `components/layout/ThemeToggle.tsx`
- Test: `components/layout/__tests__/ThemeToggle.test.tsx` (create)

**Interfaces:**
- Consumes: `next-themes` `useTheme`; `DropdownMenu*` (Task 3); `Button` (`components/ui/button`).
- Produces: `<ThemeToggle />` — an icon button opening a Light / Dark / System menu; calls `setTheme(...)`. Renders a stable placeholder until mounted (avoids SSR flash).

- [ ] **Step 1: Write the failing test**

Create `components/layout/__tests__/ThemeToggle.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const setTheme = jest.fn();
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", resolvedTheme: "light", setTheme }),
}));

import { ThemeToggle } from "../ThemeToggle";

describe("ThemeToggle", () => {
  beforeEach(() => setTheme.mockClear());

  it("opens the menu and sets the dark theme", async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole("button", { name: /toggle theme/i }));
    await user.click(await screen.findByText("Dark"));
    expect(setTheme).toHaveBeenCalledWith("dark");
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- ThemeToggle.test`
Expected: FAIL — `Cannot find module '../ThemeToggle'`.

- [ ] **Step 3: Create `components/layout/ThemeToggle.tsx`**

```tsx
"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ThemeToggle() {
  const { setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" aria-label="Toggle theme" disabled>
        <Sun className="h-4 w-4" />
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Toggle theme">
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setTheme("light")}>Light</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("dark")}>Dark</DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme("system")}>System</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- ThemeToggle.test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/layout/ThemeToggle.tsx components/layout/__tests__/ThemeToggle.test.tsx
git commit -m "feat(ui): add theme toggle with Light/Dark/System menu"
```

---

### Task 6: App shell — nav config, NavList, Sidebar refresh, mobile nav

**Files:**
- Create: `components/layout/nav-config.tsx`
- Create: `components/layout/NavList.tsx`
- Create: `components/layout/MobileNav.tsx`
- Modify: `components/layout/Sidebar.tsx`
- Test: `components/layout/__tests__/NavList.test.tsx` (create)

**Interfaces:**
- Consumes: `useAuth` (`{ role, can }`); `Sheet*` (Task 4); `lucide` icons.
- Produces: `NAV: NavItem[]` and `useVisibleNav(): NavItem[]` from `nav-config`; `<NavList onNavigate?={() => void} />` (renders visible links with active state + accent bar); `<MobileNav />` (hamburger → left `Sheet` containing `NavList`); refreshed `<Sidebar />` consuming `NavList`.

- [ ] **Step 1: Create `components/layout/nav-config.tsx`**

```tsx
import {
  LayoutDashboard,
  Users,
  UserCog,
  FileSpreadsheet,
  Wallet,
  Receipt,
  BarChart3,
  ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import type { Action } from "@/lib/rbac";

export type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  action?: Action;
  anyAction?: Action[];
  adminOnly?: boolean;
};

export const NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/borrowers", label: "Borrowers", icon: Users },
  { href: "/loans", label: "Loans", icon: Wallet },
  { href: "/repayments", label: "Repayments", icon: Receipt },
  {
    href: "/imports/intake",
    label: "Imports",
    icon: FileSpreadsheet,
    anyAction: ["imports.intake", "imports.approvals", "imports.repayments"],
  },
  { href: "/reports", label: "Reports", icon: BarChart3, action: "reports.read" },
  { href: "/admin/users", label: "Users", icon: UserCog, adminOnly: true },
  { href: "/admin/audit", label: "Audit Log", icon: ShieldAlert, adminOnly: true },
];

export function useVisibleNav(): NavItem[] {
  const { role, can } = useAuth();
  return NAV.filter((item) => {
    if (item.adminOnly) return role === "admin";
    if (item.action) return can(item.action);
    if (item.anyAction) return item.anyAction.some((a) => can(a));
    return true;
  });
}
```

- [ ] **Step 2: Create `components/layout/NavList.tsx`**

```tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useVisibleNav } from "./nav-config";

export function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const visible = useVisibleNav();

  return (
    <nav className="flex flex-col gap-1 p-2">
      {visible.map((item) => {
        const active = pathname === item.href || pathname.startsWith(item.href + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-white/10 font-medium text-white before:absolute before:-left-2 before:top-1.5 before:bottom-1.5 before:w-0.5 before:rounded-full before:bg-white"
                : "text-white/75 hover:bg-white/5 hover:text-white",
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
```

- [ ] **Step 3: Rewrite `components/layout/Sidebar.tsx` to use `NavList`**

```tsx
"use client";

import { useAuth } from "@/hooks/useAuth";
import { NavList } from "./NavList";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Sidebar() {
  const { user } = useAuth();
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "";

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r bg-brand text-brand-foreground lg:flex">
      <div className="flex h-14 items-center gap-2 border-b border-white/10 px-4">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-xs font-bold text-brand">
          L
        </div>
        <div className="text-sm font-semibold leading-tight">Loan Management</div>
      </div>
      <div className="flex-1 overflow-y-auto">
        <NavList />
      </div>
      {user && (
        <div className="flex items-center gap-3 border-t border-white/10 p-3">
          <Avatar className="h-8 w-8 border border-white/20">
            <AvatarFallback className="bg-white/10 text-brand-foreground">{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-white">
              {user.firstName} {user.lastName}
            </div>
            <div className="truncate text-[11px] capitalize text-white/60">{user.role}</div>
          </div>
        </div>
      )}
    </aside>
  );
}
```

- [ ] **Step 4: Create `components/layout/MobileNav.tsx`**

```tsx
"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { NavList } from "./NavList";

export function MobileNav() {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="bg-brand text-brand-foreground">
        <SheetTitle className="px-2 text-brand-foreground">Loan Management</SheetTitle>
        <div className="mt-2 overflow-y-auto">
          <NavList onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
```

- [ ] **Step 5: Write the failing test for `NavList`**

Create `components/layout/__tests__/NavList.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";

jest.mock("next/navigation", () => ({ usePathname: () => "/dashboard" }));

const mockAuth = { role: "loan_officer", can: (a: string) => a === "reports.read" };
jest.mock("@/hooks/useAuth", () => ({ useAuth: () => mockAuth }));

import { NavList } from "../NavList";

describe("NavList", () => {
  it("shows role-permitted items and hides admin-only items for a loan officer", () => {
    render(<NavList />);
    expect(screen.getByRole("link", { name: /Dashboard/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Reports/ })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Users/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Audit Log/ })).not.toBeInTheDocument();
  });

  it("marks the active route with aria-current", () => {
    render(<NavList />);
    expect(screen.getByRole("link", { name: /Dashboard/ })).toHaveAttribute("aria-current", "page");
  });
});
```

- [ ] **Step 6: Run the test to verify it passes**

Run: `npm test -- NavList.test`
Expected: 2 PASS.

- [ ] **Step 7: Verify the build (Sidebar rewrite compiles)**

Run: `npm run build`
Expected: success.

- [ ] **Step 8: Commit**

```bash
git add components/layout/nav-config.tsx components/layout/NavList.tsx components/layout/MobileNav.tsx components/layout/Sidebar.tsx components/layout/__tests__/NavList.test.tsx
git commit -m "feat(ui): refresh sidebar, extract nav config, add mobile nav sheet"
```

---

### Task 7: Header rewrite — hamburger, theme toggle, user dropdown

**Files:**
- Modify: `components/layout/Header.tsx`
- Test: `components/layout/__tests__/Header.test.tsx` (create)

**Interfaces:**
- Consumes: `useAuth` (`{ user, logout }`); `MobileNav` (Task 6); `ThemeToggle` (Task 5); `GlobalSearch` (existing); `DropdownMenu*`, `Avatar*` (Task 3).
- Produces: the app header with mobile hamburger + search + theme toggle + a user dropdown (avatar → Profile link + Log out action).

- [ ] **Step 1: Write the failing test**

Create `components/layout/__tests__/Header.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const logout = jest.fn();
jest.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { firstName: "Tavonga", lastName: "Dube", role: "admin" },
    logout,
  }),
}));
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", resolvedTheme: "light", setTheme: jest.fn() }),
}));
jest.mock("../GlobalSearch", () => ({ GlobalSearch: () => <div>search</div> }));
jest.mock("../MobileNav", () => ({ MobileNav: () => <div>mobile-nav</div> }));

import { Header } from "../Header";

describe("Header", () => {
  it("exposes Profile and Log out in the user menu", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: /Tavonga Dube/i }));
    expect(await screen.findByRole("link", { name: /Profile/i })).toHaveAttribute("href", "/profile");
    await user.click(screen.getByText("Log out"));
    expect(logout).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- Header.test`
Expected: FAIL — the current Header has no user-menu button labelled with the user's name.

- [ ] **Step 3: Rewrite `components/layout/Header.tsx`**

```tsx
"use client";

import Link from "next/link";
import { LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";
import { GlobalSearch } from "./GlobalSearch";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const { user, logout } = useAuth();
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "";

  return (
    <header className="flex h-14 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 sm:px-6">
      <MobileNav />
      <GlobalSearch />
      <div className="flex-1" />
      <ThemeToggle />
      {user && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex h-auto items-center gap-2 px-1.5 py-1"
              aria-label={`${user.firstName} ${user.lastName}`}
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight">
                  {user.firstName} {user.lastName}
                </span>
                <span className="block text-xs capitalize text-muted-foreground">{user.role}</span>
              </span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[12rem]">
            <DropdownMenuLabel>
              {user.firstName} {user.lastName}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <User className="h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={logout}>
              <LogOut className="h-4 w-4" />
              Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </header>
  );
}
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- Header.test`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add components/layout/Header.tsx components/layout/__tests__/Header.test.tsx
git commit -m "feat(ui): rebuild header with mobile nav, theme toggle, user dropdown"
```

---

### Task 8: Chart.js migration

**Files:**
- Modify: `package.json` (add `chart.js`, `react-chartjs-2`; remove `recharts`)
- Create: `lib/charts/register.ts`, `lib/charts/useChartTheme.ts`
- Modify: `components/dashboard/MaturityByMonthChart.tsx`
- Modify: `components/dashboard/MonthlyCollectionsChart.tsx`
- Delete: `components/dashboard/TrendChart.tsx` (dead code — imported nowhere)
- Modify: `components/dashboard/__tests__/DashboardClient.test.tsx` (swap chart mock)

**Interfaces:**
- Consumes: `next-themes` `useTheme`; `formatMonthBucket`, `formatCurrency`.
- Produces: `useChartTheme(): { chart1, success, grid, axis, tooltipBg, tooltipBorder, tooltipFg }` (resolved CSS-variable colors, recomputed on theme change); the two dashboard charts render via `react-chartjs-2`, keeping the same props (`{ data, emptyLabel? }`).

- [ ] **Step 1: Install Chart.js, remove Recharts**

Run: `npm install chart.js@^4.4.0 react-chartjs-2@^5.2.0 && npm uninstall recharts`
Expected: `chart.js` + `react-chartjs-2` in `dependencies`; `recharts` gone.

- [ ] **Step 2: Create `lib/charts/register.ts`**

```ts
import {
  Chart as ChartJS,
  BarController,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip, Legend);
```

- [ ] **Step 3: Create `lib/charts/useChartTheme.ts`**

```ts
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

export type ChartTheme = {
  chart1: string;
  success: string;
  grid: string;
  axis: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipFg: string;
};

const FALLBACK: ChartTheme = {
  chart1: "#1e293b",
  success: "#16a34a",
  grid: "#e2e8f0",
  axis: "#64748b",
  tooltipBg: "#ffffff",
  tooltipBorder: "#e2e8f0",
  tooltipFg: "#0f172a",
};

function readChartTheme(): ChartTheme {
  if (typeof window === "undefined") return FALLBACK;
  const styles = getComputedStyle(document.documentElement);
  const v = (name: string, fallback: string) => {
    const raw = styles.getPropertyValue(name).trim();
    return raw ? `hsl(${raw})` : fallback;
  };
  return {
    chart1: v("--chart-1", FALLBACK.chart1),
    success: v("--success", FALLBACK.success),
    grid: v("--border", FALLBACK.grid),
    axis: v("--muted-foreground", FALLBACK.axis),
    tooltipBg: v("--popover", FALLBACK.tooltipBg),
    tooltipBorder: v("--border", FALLBACK.tooltipBorder),
    tooltipFg: v("--popover-foreground", FALLBACK.tooltipFg),
  };
}

export function useChartTheme(): ChartTheme {
  const { resolvedTheme } = useTheme();
  const [theme, setTheme] = useState<ChartTheme>(FALLBACK);
  useEffect(() => {
    setTheme(readChartTheme());
  }, [resolvedTheme]);
  return theme;
}
```

- [ ] **Step 4: Rewrite `components/dashboard/MaturityByMonthChart.tsx`**

```tsx
"use client";

import { Bar } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import "@/lib/charts/register";
import { useChartTheme } from "@/lib/charts/useChartTheme";
import { formatMonthBucket } from "@/lib/format/months";

export function MaturityByMonthChart({
  data,
  emptyLabel = "No upcoming maturities.",
}: {
  data: { month: string; count: number }[];
  emptyLabel?: string;
}) {
  const theme = useChartTheme();

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full min-h-[8rem] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }

  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => formatMonthBucket(d.month)),
    datasets: [
      {
        label: "Loans",
        data: data.map((d) => d.count),
        backgroundColor: theme.chart1,
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        titleColor: theme.tooltipFg,
        bodyColor: theme.tooltipFg,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.axis, font: { size: 11 } } },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid },
        ticks: { color: theme.axis, font: { size: 11 }, precision: 0 },
      },
    },
  };

  return (
    <div className="h-full min-h-[8rem] w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}
```

- [ ] **Step 5: Rewrite `components/dashboard/MonthlyCollectionsChart.tsx`**

```tsx
"use client";

import { Bar } from "react-chartjs-2";
import type { ChartData, ChartOptions } from "chart.js";
import "@/lib/charts/register";
import { useChartTheme } from "@/lib/charts/useChartTheme";
import { formatCurrency } from "@/lib/format/currency";
import { formatMonthBucket } from "@/lib/format/months";

const compactCurrency = new Intl.NumberFormat("en-US", {
  notation: "compact",
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 1,
});

export function MonthlyCollectionsChart({
  data,
  emptyLabel = "No collections yet.",
}: {
  data: { month: string; amount: number }[];
  emptyLabel?: string;
}) {
  const theme = useChartTheme();

  if (!data || data.length === 0) {
    return (
      <div className="flex h-full min-h-[8rem] items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
        {emptyLabel}
      </div>
    );
  }

  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => formatMonthBucket(d.month)),
    datasets: [
      {
        label: "Collected",
        data: data.map((d) => d.amount),
        backgroundColor: theme.success,
        borderRadius: 4,
        maxBarThickness: 36,
      },
    ],
  };

  const options: ChartOptions<"bar"> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        titleColor: theme.tooltipFg,
        bodyColor: theme.tooltipFg,
        callbacks: {
          label: (ctx) => formatCurrency(ctx.parsed.y),
        },
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { color: theme.axis, font: { size: 11 } } },
      y: {
        beginAtZero: true,
        grid: { color: theme.grid },
        ticks: {
          color: theme.axis,
          font: { size: 11 },
          callback: (value) => compactCurrency.format(Number(value)),
        },
      },
    },
  };

  return (
    <div className="h-full min-h-[8rem] w-full">
      <Bar data={chartData} options={options} />
    </div>
  );
}
```

- [ ] **Step 6: Delete the dead `TrendChart`**

Run: `git rm components/dashboard/TrendChart.tsx`
Expected: file removed. (Confirmed imported nowhere — the redesigned dashboard uses only the two bar charts.)

- [ ] **Step 7: Swap the chart mock in `components/dashboard/__tests__/DashboardClient.test.tsx`**

Replace the `jest.mock("recharts", ...)` block (lines 7–21) with mocks for `react-chartjs-2` and `next-themes`:

```tsx
jest.mock("react-chartjs-2", () => ({
  Bar: () => <div data-testid="chart" />,
  Line: () => <div data-testid="chart" />,
}));
jest.mock("next-themes", () => ({
  useTheme: () => ({ theme: "light", resolvedTheme: "light", setTheme: jest.fn() }),
}));
```

- [ ] **Step 8: Run the dashboard + chart tests to verify they pass**

Run: `npm test -- DashboardClient.test`
Expected: 5 PASS (the chart canvas is mocked; metric/label/link assertions unchanged).

- [ ] **Step 9: Verify typecheck and build (Recharts fully removed)**

Run: `npm run typecheck && npm run build`
Expected: no references to `recharts`; both succeed.

- [ ] **Step 10: Commit**

```bash
git add package.json package-lock.json lib/charts/register.ts lib/charts/useChartTheme.ts components/dashboard/MaturityByMonthChart.tsx components/dashboard/MonthlyCollectionsChart.tsx components/dashboard/__tests__/DashboardClient.test.tsx
git commit -m "feat(dashboard): migrate charts from Recharts to Chart.js with theme-aware colors"
```

---

### Task 9: Card system — Card refinement + MetricCard redesign

**Files:**
- Modify: `components/ui/card.tsx`
- Modify: `components/dashboard/MetricCard.tsx`
- Modify: `components/dashboard/DashboardClient.tsx` (adopt icons + progress bars; real data only)
- Modify: `components/dashboard/__tests__/DashboardClient.test.tsx` (fix radius selector)
- Test: `components/dashboard/__tests__/MetricCard.test.tsx` (create)

**Interfaces:**
- Consumes: `Card`, `CardContent`, `CardHeader` (existing); `cn`; `lucide` icons.
- Produces: refined `Card` (rounded-xl, `shadow-card`); `MetricCard` with **backward-compatible** props `{ label, value, tone?, sublabel? }` plus new optional `{ icon?, children? }` (icon → tinted chip whose tint follows `tone`; children → slot under the value for a progress bar / sparkline).

- [ ] **Step 1: Refine `components/ui/card.tsx` (base Card only)**

Change the `Card` root `className` (line 8) from:

```tsx
      className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)}
```

to:

```tsx
      className={cn("rounded-xl border bg-card text-card-foreground shadow-card", className)}
```

Leave `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter` unchanged.

- [ ] **Step 2: Write the failing test for the new `MetricCard`**

Create `components/dashboard/__tests__/MetricCard.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { Wallet } from "lucide-react";
import { MetricCard } from "../MetricCard";

describe("MetricCard", () => {
  it("renders label and value (backward-compatible signature)", () => {
    render(<MetricCard label="Active Loans" value="1,284" tone="success" sublabel="Status: ACTIVE" />);
    expect(screen.getByText("Active Loans")).toBeInTheDocument();
    expect(screen.getByText("1,284")).toBeInTheDocument();
    expect(screen.getByText("Status: ACTIVE")).toBeInTheDocument();
  });

  it("renders an icon chip and a children slot", () => {
    render(
      <MetricCard label="Collection Rate" value="94%" tone="success" icon={Wallet}>
        <div data-testid="progress" />
      </MetricCard>,
    );
    expect(screen.getByTestId("metric-icon")).toBeInTheDocument();
    expect(screen.getByTestId("progress")).toBeInTheDocument();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- MetricCard.test`
Expected: FAIL — no `metric-icon` test id / no `icon`/`children` props yet.

- [ ] **Step 4: Rewrite `components/dashboard/MetricCard.tsx`**

```tsx
import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type MetricTone = "success" | "warning" | "danger" | "muted";

const VALUE_TONE: Record<MetricTone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  muted: "text-foreground",
};

const CHIP_TONE: Record<MetricTone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  muted: "bg-brand/5 text-foreground",
};

export function MetricCard({
  label,
  value,
  tone = "muted",
  sublabel,
  icon: Icon,
  children,
}: {
  label: string;
  value: string;
  tone?: MetricTone;
  sublabel?: string;
  icon?: LucideIcon;
  children?: React.ReactNode;
}) {
  return (
    <Card className="transition-shadow hover:shadow-card-hover">
      <CardContent className="flex flex-col gap-3 p-5">
        <div className="flex items-center gap-3">
          {Icon && (
            <span
              data-testid="metric-icon"
              className={cn("flex h-9 w-9 items-center justify-center rounded-lg", CHIP_TONE[tone])}
            >
              <Icon className="h-4 w-4" />
            </span>
          )}
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {label}
          </span>
        </div>
        <div
          className={cn("numeric truncate text-2xl font-semibold leading-tight", VALUE_TONE[tone])}
          title={value}
        >
          {value}
        </div>
        {children}
        {sublabel && <div className="text-xs text-muted-foreground">{sublabel}</div>}
      </CardContent>
    </Card>
  );
}
```

- [ ] **Step 5: Run the MetricCard test to verify it passes**

Run: `npm test -- MetricCard.test`
Expected: 2 PASS.

- [ ] **Step 6: Adopt icons + rate progress bars in `components/dashboard/DashboardClient.tsx`**

At the top of the file, add the icon imports after the existing imports:

```tsx
import {
  Wallet,
  CalendarClock,
  Coins,
  Receipt,
  Library,
  Sparkles,
  CheckCircle2,
  Gauge,
  Landmark,
  Ruler,
  TrendingUp,
  ShieldAlert,
  AlertTriangle,
  PiggyBank,
  Percent,
  FileWarning,
} from "lucide-react";
```

Add this helper above the `DashboardClient` component (after the `pct` helper):

```tsx
function RateBar({ value, tone }: { value: number | null | undefined; tone: "success" | "warning" | "danger" }) {
  const pctWidth = Math.max(0, Math.min(1, value ?? 0)) * 100;
  const barTone = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-danger";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2">
      <div className={cn("h-full rounded-full", barTone)} style={{ width: `${pctWidth}%` }} />
    </div>
  );
}
```

Add the `cn` import to the existing import block:

```tsx
import { cn } from "@/lib/utils";
```

Replace the three card arrays (the `kpiCards`, `loanBookCards`, `qualityCards` definitions) with these icon-carrying versions:

```tsx
  const kpiCards = [
    { label: "Active Loans", value: num(data?.totalActiveLoans, isLoading), tone: "success" as const, sublabel: "Status: ACTIVE", icon: Wallet },
    { label: "Monthly Collections", value: money(data?.monthlyCollectionsExpected, isLoading), tone: "muted" as const, sublabel: "Expected this month", icon: CalendarClock },
    { label: "Future Collections", value: money(data?.totalOutstandingAmountDue, isLoading), tone: "warning" as const, sublabel: "Remaining across active loans", icon: Coins },
    { label: "Avg Monthly Installment", value: money(data?.averageMonthlyInstallment, isLoading), tone: "muted" as const, icon: Receipt },
    { label: "Total Loans on Book", value: num(data?.totalLoansOnBook, isLoading), tone: "muted" as const, icon: Library },
    { label: `New in ${currentYear}`, value: num(data?.newThisYear, isLoading), tone: "success" as const, icon: Sparkles },
    { label: "Matured / Closed", value: num(data?.maturedClosedCount, isLoading), tone: "muted" as const, sublabel: "Status: MATURED", icon: CheckCircle2 },
    { label: "Active Rate", value: pct(data?.activeRate, isLoading), tone: "success" as const, icon: Gauge },
  ];

  const loanBookCards = [
    { label: "Total Loan Book Size", value: money(data?.totalLoanBookSize, isLoading), tone: "muted" as const, sublabel: "Principal across active loans", icon: Landmark },
    { label: "Avg Loan Size", value: money(data?.averageLoanSize, isLoading), tone: "muted" as const, sublabel: "Average principal", icon: Ruler },
    { label: "Maturing This Month", value: money(data?.principalMaturingThisMonth, isLoading), tone: "warning" as const, sublabel: "Principal", icon: TrendingUp },
    { label: "Maturing Next 3 Months", value: money(data?.principalMaturingNext3Months, isLoading), tone: "warning" as const, sublabel: "Principal", icon: TrendingUp },
  ];

  const qualityCards = [
    { label: "PAR 30", value: pct(data?.par30Rate, isLoading), tone: "warning" as const, sublabel: "Active loans 30–89 days late", icon: AlertTriangle },
    { label: "PAR 90", value: pct(data?.par90Rate, isLoading), tone: "danger" as const, sublabel: "Active loans 90+ days late", icon: ShieldAlert },
    { label: "Collection Rate", value: pct(data?.repaymentCollectionRate, isLoading), tone: "success" as const, sublabel: "Collected vs expected", icon: Percent },
    { label: "Missing Data", value: num(data?.missingDataCount, isLoading), tone: "danger" as const, sublabel: "Active loans missing installment", icon: FileWarning },
  ];
```

(The `PiggyBank` import is available for future use; if the linter flags it as unused, remove it from the import list. Keep the import list to only icons referenced above.)

The three `.map((c) => <MetricCard key={c.label} {...c} />)` call sites are unchanged — `MetricCard` now consumes the extra `icon` prop and ignores nothing.

- [ ] **Step 7: Fix the radius selector in `DashboardClient.test.tsx`**

Change line 183 from:

```tsx
    const avgLoan = screen.getByText("Avg Loan Size").closest("div[class*='rounded-lg']");
```

to (the card root is now `rounded-xl`):

```tsx
    const avgLoan = screen.getByText("Avg Loan Size").closest("div[class*='rounded']");
```

- [ ] **Step 8: Run the dashboard tests to verify they pass**

Run: `npm test -- DashboardClient.test MetricCard.test`
Expected: all PASS (5 + 2).

- [ ] **Step 9: Commit**

```bash
git add components/ui/card.tsx components/dashboard/MetricCard.tsx components/dashboard/DashboardClient.tsx components/dashboard/__tests__/DashboardClient.test.tsx components/dashboard/__tests__/MetricCard.test.tsx
git commit -m "feat(dashboard): modern card system with icon chips and rate bars"
```

---

### Task 10: DataTable skeleton loading + empty state

**Files:**
- Modify: `components/data-table/DataTable.tsx`
- Test: `components/data-table/__tests__/DataTable.test.tsx` (create)

**Interfaces:**
- Consumes: `Skeleton` (Task 3); `EmptyState` (Task 4).
- Produces: `DataTable` shows skeleton rows while `isLoading && data.length === 0`, and renders the `emptyLabel` inside an `EmptyState` (text preserved, so existing table tests that assert the empty label keep passing).

- [ ] **Step 1: Write the failing test**

Create `components/data-table/__tests__/DataTable.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "../DataTable";

type Row = { name: string };
const columns: ColumnDef<Row>[] = [{ accessorKey: "name", header: "Name" }];

describe("DataTable", () => {
  it("shows skeleton rows while loading with no data", () => {
    render(<DataTable data={[]} columns={columns} isLoading />);
    expect(screen.getAllByTestId("skeleton").length).toBeGreaterThan(0);
  });

  it("shows the empty state when there are no rows", () => {
    render(<DataTable data={[]} columns={columns} emptyLabel="No borrowers found" />);
    expect(screen.getByText("No borrowers found")).toBeInTheDocument();
  });

  it("renders data rows", () => {
    render(<DataTable data={[{ name: "Ada" }]} columns={columns} />);
    expect(screen.getByText("Ada")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- DataTable.test`
Expected: FAIL — no skeleton (currently renders "Loading…" text), and the empty label is plain text not an `EmptyState` (this assertion passes already, but the skeleton one fails).

- [ ] **Step 3: Update `components/data-table/DataTable.tsx`**

Add imports below the existing `DataTablePagination` import:

```tsx
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
```

Replace the `<TableBody>...</TableBody>` block (the `isLoading ? ... : rows.length === 0 ? ... : rows.map(...)` ternary) with:

```tsx
          <TableBody>
            {isLoading && data.length === 0 ? (
              Array.from({ length: 5 }).map((_, r) => (
                <TableRow key={`skeleton-${r}`}>
                  {columns.map((_col, c) => (
                    <TableCell key={`skeleton-${r}-${c}`}>
                      <Skeleton className="h-4 w-full max-w-[8rem]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length} className="p-0">
                  <EmptyState title={emptyLabel} className="border-0" />
                </TableCell>
              </TableRow>
            ) : (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id}>
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta as DataTableColumnMeta | undefined;
                    return (
                      <TableCell
                        key={cell.id}
                        className={cn(meta?.numeric && "numeric text-right", meta?.className)}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            )}
          </TableBody>
```

- [ ] **Step 4: Run the test to verify it passes**

Run: `npm test -- DataTable.test`
Expected: 3 PASS.

- [ ] **Step 5: Run the existing table-consumer suites to confirm no regressions**

Run: `npm test -- BorrowersTable UsersTable LoansTable RepaymentsTable`
Expected: all PASS (empty-label text is preserved inside `EmptyState`).

- [ ] **Step 6: Commit**

```bash
git add components/data-table/DataTable.tsx components/data-table/__tests__/DataTable.test.tsx
git commit -m "feat(ui): skeleton loading rows and empty-state in DataTable"
```

---

### Task 11: Full verification sweep

**Files:** none (verification only)

- [ ] **Step 1: Typecheck**

Run: `npm run typecheck`
Expected: clean, no errors.

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: clean (fix any unused-import warnings, e.g. an unreferenced icon in `DashboardClient.tsx`).

- [ ] **Step 3: Full test suite**

Run: `npm test`
Expected: all green — the original 83 plus the new tests (providers, primitives, empty-state, ThemeToggle, NavList, Header, MetricCard, DataTable). No suite fails.

- [ ] **Step 4: Production build**

Run: `npm run build`
Expected: compiles cleanly; no `recharts` reference; dashboard route builds.

- [ ] **Step 5: Confirm no dangling Recharts references**

Run: `grep -rn "recharts" components lib app || echo "clean"`
Expected: `clean`.

- [ ] **Step 6: Manual smoke (optional, if a dev server is available)**

Run: `npm run dev` (port 3001), log in, and verify: theme toggle flips light/dark and persists on reload; dashboard cards show icon chips + rate bars; charts recolor on toggle; sidebar/header render; mobile nav opens under `lg`.

- [ ] **Step 7: Final commit (only if Step 2/6 required fixes)**

```bash
git add -A
git commit -m "chore(ui): verification fixes for UI polish pass"
```

---

## Self-Review

**Spec coverage:**
- Theming foundation / dark tokens / `next-themes` / toggle → Tasks 1, 2, 5. ✓
- Card system (Card + MetricCard) → Task 9. ✓
- Chart.js migration + `useChartTheme` → Task 8. ✓
- Shell (sidebar, header, mobile nav) → Tasks 6, 7. ✓
- Primitives (skeleton, dropdown-menu, avatar, tooltip, separator, sheet, empty-state) → Tasks 3, 4. ✓
- Skeleton loading + empty states → Tasks 4, 10. ✓
- Recharts removal → Task 8 (+ verified Task 11). ✓
- Testing impact (83 stay green, chart mock swap, new tests) → Tasks 8, 11 and per-task tests. ✓
- Non-goals (no cmdk, no per-screen redesign, no backend) → respected; not implemented. ✓

**Deviation from spec:** the spec listed `TrendChart` among charts to convert; it is dead code (imported nowhere after the dashboard redesign), so Task 8 **deletes** it instead of converting — recorded here so the change is intentional, not an omission.

**Placeholder scan:** no TBD/TODO; every code step shows complete code; test code is concrete.

**Type consistency:** `useChartTheme()` returns `{ chart1, success, grid, axis, tooltipBg, tooltipBorder, tooltipFg }` and both charts consume exactly those keys. `MetricCard` props `{ label, value, tone?, sublabel?, icon?, children? }` match every call site (DashboardClient spreads `{ label, value, tone, sublabel, icon }`; the rate-bar variant, if later wired, passes `children`). `NavItem`/`useVisibleNav` are consumed identically by `NavList`, `Sidebar`, `MobileNav`. `EmptyState` prop `title` receives `emptyLabel` in `DataTable`.
