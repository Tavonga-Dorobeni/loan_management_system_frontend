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
