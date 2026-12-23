import { describe, expect, it } from "vitest";
import { services } from "./content";
import { serviceGroups } from "./service-groups";

const grouped = serviceGroups.flatMap((group) => group.slugs);
const known = services.map((service) => service.slug);

describe("service groups", () => {
  it("places every service in exactly one group", () => {
    expect([...grouped].sort()).toEqual([...known].sort());
  });

  it("references no unknown slug", () => {
    expect(grouped.filter((slug) => !known.includes(slug))).toEqual([]);
  });

  it("names the four disciplines in order", () => {
    expect(serviceGroups.map((group) => group.name)).toEqual([
      "Compliance advisory",
      "Risk advisory",
      "Audit and assurance",
      "Training",
    ]);
  });
});
