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
