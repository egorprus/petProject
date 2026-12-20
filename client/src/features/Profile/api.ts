import { baseApi } from "@shared/api/baseApi";
import { PageItem } from "@shared/types/types";

export const pagesApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    /** visible=true — only pages the user hasn't hidden, otherwise all pages */
    getPages: b.query<PageItem[], boolean | void>({
      query: (visible) => ({ url: "/pages", params: visible ? { visible: true } : undefined }),
      providesTags: ["Pages"],
    }),
  }),
});

export const { useGetPagesQuery } = pagesApi;
