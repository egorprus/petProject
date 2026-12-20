import { CalendarEventType } from "@shared/types/enums";
import { CalendarEventFormData } from "@shared/types/types";
import { groupEvents, hexToRgba, isDayWithinEvent, mapEventsToDataSource, TYPE_COLORS } from "./calendarUtils";

const event = (startDate: string, endDate: string): CalendarEventFormData => ({
  _id: "1",
  startDate,
  endDate,
  description: "Trip",
  type: CalendarEventType.holiday,
  isRecurring: false,
});

describe("isDayWithinEvent", () => {
  const trip = event("2024-06-10T15:30:00", "2024-06-12T09:00:00");

  it("includes the first and the last day regardless of time of day", () => {
    expect(isDayWithinEvent(new Date(2024, 5, 10, 0, 0), trip)).toBe(true);
    expect(isDayWithinEvent(new Date(2024, 5, 12, 23, 59), trip)).toBe(true);
  });

  it("includes days in between", () => {
    expect(isDayWithinEvent(new Date(2024, 5, 11), trip)).toBe(true);
  });

  it("excludes days outside the range", () => {
    expect(isDayWithinEvent(new Date(2024, 5, 9, 23, 59), trip)).toBe(false);
    expect(isDayWithinEvent(new Date(2024, 5, 13), trip)).toBe(false);
  });
});

describe("groupEvents", () => {
  it("merges events of the same color and counts them", () => {
    const groups = groupEvents([
      { startDate: new Date(), endDate: new Date(), name: "Mom", color: "#4285f4" },
      { startDate: new Date(), endDate: new Date(), name: "Dad", color: "#4285f4" },
      { startDate: new Date(), endDate: new Date(), name: "Standup", color: "#28ce97" },
    ]);
    expect(groups).toEqual([
      { key: "#4285f4", color: "#4285f4", name: "Mom, Dad", count: 2 },
      { key: "#28ce97", color: "#28ce97", name: "Standup", count: 1 },
    ]);
  });
});

describe("hexToRgba", () => {
  it("converts 6- and 3-digit hex", () => {
    expect(hexToRgba("#28ce97", 0.5)).toBe("rgba(40, 206, 151, 0.5)");
    expect(hexToRgba("#fff", 1)).toBe("rgba(255, 255, 255, 1)");
  });
});

describe("mapEventsToDataSource", () => {
  it("maps fields and picks the color by event type", () => {
    const [item] = mapEventsToDataSource([event("2024-01-01T00:00:00", "2024-01-02T00:00:00")]);
    expect(item).toMatchObject({ id: "1", name: "Trip", color: TYPE_COLORS.holiday });
    expect(item.startDate).toBeInstanceOf(Date);
  });
});
