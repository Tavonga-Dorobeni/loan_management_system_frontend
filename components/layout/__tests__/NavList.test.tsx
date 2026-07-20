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
