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
