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
