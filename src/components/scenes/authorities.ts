import { regulatoryMatrix } from "@/lib/content";

/** Each sector with the step its first authority takes in the scene. */
export const sectors = regulatoryMatrix.map((sector, i) => ({
  ...sector,
  first: regulatoryMatrix.slice(0, i).reduce((sum, { rows }) => sum + rows.length, 0),
}));

export const authorityNames = regulatoryMatrix.flatMap(({ rows }) => rows.map((r) => r.authority));
