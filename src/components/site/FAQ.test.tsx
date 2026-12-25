import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { FAQSection } from "./Sections";

describe("FAQSection", () => {
  it("renders all FAQ questions", () => {
    render(<FAQSection />);
    expect(screen.getByText("What does Méntämark do?")).toBeInTheDocument();
    expect(screen.getByText("Which regulators do you support?")).toBeInTheDocument();
    expect(screen.getByText("What is an outsourced compliance function?")).toBeInTheDocument();
    expect(screen.getByText("How does the engagement work?")).toBeInTheDocument();
  });

  it("hides answers by default", () => {
    render(<FAQSection />);
    expect(
      screen.queryByText("We are a practical regulatory compliance and risk advisory firm"),
    ).not.toBeInTheDocument();
  });

  it("reveals an answer when its question is clicked", () => {
    render(<FAQSection />);
    const question = screen.getByText("What does Méntämark do?");
    fireEvent.click(question.closest("button")!);
    expect(
      screen.getByText(/We are a regulatory compliance and risk advisory firm in the UAE/),
    ).toBeInTheDocument();
  });

  it("closes an answer when its question is clicked again", () => {
    render(<FAQSection />);
    const question = screen.getByText("What does Méntämark do?");
    const button = question.closest("button")!;
    fireEvent.click(button);
    expect(
      screen.getByText(/We are a regulatory compliance and risk advisory firm in the UAE/),
    ).toBeInTheDocument();
    fireEvent.click(button);
    expect(
      screen.queryByText(/We are a regulatory compliance and risk advisory firm in the UAE/),
    ).not.toBeInTheDocument();
  });
});
