import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { regulatoryMatrix, regulatoryPage } from "@/lib/content";
import { RegulatorChapters } from "./RegulatorChapters";

describe("regulator chapters", () => {
  it("shows every authority with its scope, with nothing to expand", () => {
    render(<RegulatorChapters />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    for (const sector of regulatoryMatrix) {
      const chapter = screen.getByRole("article", { name: sector.category });
      for (const row of sector.rows) {
        expect(within(chapter).getByRole("heading", { name: row.authority })).toBeInTheDocument();
        expect(within(chapter).getByText(row.scope)).toBeInTheDocument();
      }
    }
  });

  it("lists every regulated sector with what its supervisor looks at", () => {
    render(<RegulatorChapters />);
    const sectors = screen.getByRole("article", { name: "Regulated sectors we serve" });
    for (const sector of regulatoryPage.serve.flatMap((group) => group.sectors)) {
      expect(within(sectors).getByText(sector.title)).toBeInTheDocument();
      expect(within(sectors).getByText(sector.focus)).toBeInTheDocument();
    }
  });

  it("gives each chapter its own photograph", () => {
    render(<RegulatorChapters />);
    expect(screen.getAllByRole("img")).toHaveLength(4);
  });
});
