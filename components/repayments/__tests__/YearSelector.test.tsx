import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { YearSelector } from "../YearSelector";

describe("YearSelector", () => {
  it("renders the supplied years and reflects the value", async () => {
    render(<YearSelector value={2026} years={[2025, 2026, 2027]} onChange={() => {}} />);
    const trigger = screen.getByRole("combobox", { name: /year/i });
    expect(trigger).toHaveTextContent("2026");

    const user = userEvent.setup();
    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    const options = within(listbox)
      .getAllByRole("option")
      .map((o) => o.textContent);
    expect(options).toEqual(["2025", "2026", "2027"]);
  });

  it("calls onChange with a number when the user selects a different year", async () => {
    const onChange = jest.fn();
    render(<YearSelector value={2026} years={[2025, 2026, 2027]} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("combobox", { name: /year/i }));
    await user.click(await screen.findByRole("option", { name: "2027" }));
    expect(onChange).toHaveBeenCalledWith(2027);
  });

  it("falls back to showing the current value when years list is empty", async () => {
    render(<YearSelector value={2030} years={[]} onChange={() => {}} />);
    const trigger = screen.getByRole("combobox", { name: /year/i });
    expect(trigger).toHaveTextContent("2030");

    const user = userEvent.setup();
    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    expect(within(listbox).getAllByRole("option").map((o) => o.textContent)).toEqual(["2030"]);
  });
});
