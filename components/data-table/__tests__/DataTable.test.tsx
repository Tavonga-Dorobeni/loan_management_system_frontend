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
