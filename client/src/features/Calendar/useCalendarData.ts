import { useMemo, useState } from "react";
import {
  useCreateCalendarEventMutation,
  useDeleteCalendarEventMutation,
  useGetCalendarEventsQuery,
  useUpdateCalendarEventMutation,
} from "./api";
import { isDayWithinEvent, mapEventsToDataSource } from "./calendarUtils";
import { CalendarEventFormData } from "@shared/types/types";

const EMPTY: CalendarEventFormData[] = [];

export const useCalendarData = () => {
  const [year, setYear] = useState(() => new Date().getFullYear());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: events = EMPTY } = useGetCalendarEventsQuery(year);
  const [createEvent] = useCreateCalendarEventMutation();
  const [updateEvent] = useUpdateCalendarEventMutation();
  const [deleteEvent] = useDeleteCalendarEventMutation();

  const dataSource = useMemo(() => mapEventsToDataSource(events), [events]);

  // Derived from the cache, so it stays in sync after create/update/delete refetches
  const dayEvents = useMemo(
    () => (selectedDate ? events.filter((event) => isDayWithinEvent(selectedDate, event)) : EMPTY),
    [events, selectedDate]
  );

  const handleDayClick = (date: Date) => {
    setSelectedDate(date);
    setIsModalOpen(true);
  };

  const handleCreate = async ({ _id: _, ...data }: CalendarEventFormData) => {
    await createEvent(data).unwrap();
  };

  const handleUpdate = async (id: string, { _id: _, ...data }: CalendarEventFormData) => {
    await updateEvent({ id, data }).unwrap();
  };

  const handleDelete = (id: string) => {
    deleteEvent(id);
  };

  return {
    year,
    setYear,
    dataSource,
    selectedDate,
    dayEvents,
    isModalOpen,
    closeModal: () => setIsModalOpen(false),
    handleDayClick,
    handleCreate,
    handleUpdate,
    handleDelete,
  };
};
