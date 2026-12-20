import { baseApi } from "@shared/api/baseApi";
import { CalendarEventFormData } from "@shared/types/types";

type CalendarEventPayload = Omit<CalendarEventFormData, "_id">;

const LIST = { type: "Calendar" as const, id: "LIST" };

export const calendarApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getCalendarEvents: b.query<CalendarEventFormData[], number>({
      query: (year) => ({ url: "/calendar-events", params: { year } }),
      providesTags: [LIST],
    }),
    createCalendarEvent: b.mutation<CalendarEventFormData, CalendarEventPayload>({
      query: (data) => ({ url: "/calendar-events", method: "POST", data }),
      invalidatesTags: [LIST],
    }),
    updateCalendarEvent: b.mutation<void, { id: string; data: CalendarEventPayload }>({
      query: ({ id, data }) => ({ url: `/calendar-events/${id}`, method: "PATCH", data }),
      invalidatesTags: [LIST],
    }),
    deleteCalendarEvent: b.mutation<void, string>({
      query: (id) => ({ url: `/calendar-events/${id}`, method: "DELETE" }),
      invalidatesTags: [LIST],
    }),
  }),
});

export const {
  useGetCalendarEventsQuery,
  useCreateCalendarEventMutation,
  useUpdateCalendarEventMutation,
  useDeleteCalendarEventMutation,
} = calendarApi;
