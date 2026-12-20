import { BankFormData } from "@shared/types/types";
import { groupByYearAndMonth } from "./bankUtils";

// Local noon: keeps the day/month stable regardless of the machine's timezone
const rec = (date: string, received = "100"): BankFormData => ({
  _id: date,
  date: `${date}T12:00:00`,
  expected: "1000",
  received,
});

describe("groupByYearAndMonth", () => {
  it("returns an empty list for no records", () => {
    expect(groupByYearAndMonth([])).toEqual([]);
  });

  it("groups by year, newest year first", () => {
    const result = groupByYearAndMonth([rec("2023-05-01"), rec("2025-01-10"), rec("2024-07-03")]);
    expect(result.map((g) => g.year)).toEqual(["2025", "2024", "2023"]);
  });

  it("sorts months newest first by calendar order, not alphabetically", () => {
    // Alphabetical order would put April before December
    const [year] = groupByYearAndMonth([
      rec("2024-04-01"),
      rec("2024-12-01"),
      rec("2024-02-01"),
      rec("2024-10-01"),
    ]);
    expect(year.months.map((m) => m.month)).toEqual(["December", "October", "April", "February"]);
  });

  it("puts records of the same month together, newest day first", () => {
    const [year] = groupByYearAndMonth([
      rec("2024-03-05"),
      rec("2024-03-20"),
      rec("2024-03-12"),
    ]);
    expect(year.months).toHaveLength(1);
    expect(year.months[0].items.map(({ item }) => item._id)).toEqual([
      "2024-03-20",
      "2024-03-12",
      "2024-03-05",
    ]);
  });
});
