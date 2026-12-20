import { baseApi } from "@shared/api/baseApi";
import { BankFormData } from "@shared/types/types";

type BankRecordPayload = Omit<BankFormData, "_id">;

const LIST = { type: "Bank" as const, id: "LIST" };

export const bankApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getBankRecords: b.query<BankFormData[], void>({
      query: () => ({ url: "/bank-records" }),
      providesTags: [LIST],
    }),
    createBankRecord: b.mutation<BankFormData, BankRecordPayload>({
      query: (data) => ({ url: "/bank-records", method: "POST", data }),
      invalidatesTags: [LIST],
    }),
    updateBankRecord: b.mutation<void, { id: string; data: BankRecordPayload }>({
      query: ({ id, data }) => ({ url: `/bank-records/${id}`, method: "PATCH", data }),
      invalidatesTags: [LIST],
    }),
    deleteBankRecord: b.mutation<void, string>({
      query: (id) => ({ url: `/bank-records/${id}`, method: "DELETE" }),
      invalidatesTags: [LIST],
    }),
  }),
});

export const {
  useGetBankRecordsQuery,
  useCreateBankRecordMutation,
  useUpdateBankRecordMutation,
  useDeleteBankRecordMutation,
} = bankApi;
