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
    // Radix's DropdownMenuItem asChild merges role="menuitem" onto the rendered <a>
    // (by design, for correct menu semantics), so the accessible role is "menuitem", not "link".
    expect(await screen.findByRole("menuitem", { name: /Profile/i })).toHaveAttribute("href", "/profile");
    await user.click(screen.getByText("Log out"));
    expect(logout).toHaveBeenCalled();
  });
});
