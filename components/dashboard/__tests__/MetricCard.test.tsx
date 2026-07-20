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
