import { baseApi } from "@shared/api/baseApi";
import { MovieFormData } from "@shared/types/types";

type MoviePayload = Omit<MovieFormData, "_id">;

const LIST = { type: "Movie" as const, id: "LIST" };

export const moviesApi = baseApi.injectEndpoints({
  endpoints: (b) => ({
    getMovies: b.query<MovieFormData[], void>({
      query: () => ({ url: "/movie-records" }),
      providesTags: [LIST],
    }),
    createMovie: b.mutation<MovieFormData, MoviePayload>({
      query: (data) => ({ url: "/movie-records", method: "POST", data }),
      invalidatesTags: [LIST],
    }),
    updateMovie: b.mutation<void, { id: string; data: MoviePayload }>({
      query: ({ id, data }) => ({ url: `/movie-records/${id}`, method: "PATCH", data }),
      // Optimistic: patch the list right away (favorite toggle feels instant), roll back on error
      async onQueryStarted({ id, data }, { dispatch, queryFulfilled }) {
        const patch = dispatch(
          moviesApi.util.updateQueryData("getMovies", undefined, (draft) => {
            const movie = draft.find((m) => m._id === id);
            if (movie) Object.assign(movie, data);
          })
        );
        try {
          await queryFulfilled;
        } catch {
          patch.undo();
        }
      },
    }),
    deleteMovie: b.mutation<void, string>({
      query: (id) => ({ url: `/movie-records/${id}`, method: "DELETE" }),
      invalidatesTags: [LIST],
    }),
    getShareLink: b.query<{ shareToken: string }, void>({
      query: () => ({ url: "/movie-records/share-link" }),
      providesTags: ["ShareLink"],
    }),
    regenerateShareLink: b.mutation<{ shareToken: string }, void>({
      query: () => ({ url: "/movie-records/share-link/regenerate", method: "POST" }),
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(moviesApi.util.upsertQueryData("getShareLink", undefined, data));
        } catch {
          // error is surfaced by the mutation itself
        }
      },
    }),
    // Public read-only catalog, works without a token
    getSharedMovies: b.query<MovieFormData[], string>({
      query: (token) => ({ url: `/movie-records/shared/${token}` }),
    }),
  }),
});

export const {
  useGetMoviesQuery,
  useCreateMovieMutation,
  useUpdateMovieMutation,
  useDeleteMovieMutation,
  useGetShareLinkQuery,
  useRegenerateShareLinkMutation,
  useGetSharedMoviesQuery,
} = moviesApi;
