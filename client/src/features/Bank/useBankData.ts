import { BankFormData } from "@shared/types/types";
import { useMemo } from "react";
import { getRateForDate } from "./exchangeRateCache";
import { groupByYearAndMonth } from "./bankUtils";
import {
  useCreateBankRecordMutation,
  useDeleteBankRecordMutation,
  useGetBankRecordsQuery,
  useUpdateBankRecordMutation,
} from "./api";

const EMPTY: BankFormData[] = [];

export const useBankData = () => {
  const { data: bankData = EMPTY, isLoading } = useGetBankRecordsQuery();
  const [createRecord] = useCreateBankRecordMutation();
  const [updateRecord] = useUpdateBankRecordMutation();
  const [deleteRecord] = useDeleteBankRecordMutation();

  const grouped = useMemo(() => groupByYearAndMonth(bankData), [bankData]);

  const totalExpected = useMemo(
    () =>
      grouped.reduce(
        (sum, { months }) =>
          sum + months.reduce((s, { items }) => s + Number(items[0].item.expected), 0),
        0
      ),
    [grouped]
  );

  // Stable reference: MonthReceivedTotal refetches rates whenever `items` changes
  const allItems = useMemo(() => bankData.map((item) => ({ item })), [bankData]);

  // Form submits unwrap so the modal stays open if the request fails
  const handleAdd = async ({ _id: _, ...data }: BankFormData) => {
    const rate = await getRateForDate(data.date);
    await createRecord({ ...data, rate }).unwrap();
  };

  const handleEdit = async (id: string, { _id: _, ...data }: BankFormData) => {
    const rate = await getRateForDate(data.date);
    await updateRecord({ id, data: { ...data, rate } }).unwrap();
  };

  const handleDelete = (id: string) => {
    deleteRecord(id);
  };

  return { isLoading, allItems, grouped, totalExpected, handleAdd, handleEdit, handleDelete };
};
