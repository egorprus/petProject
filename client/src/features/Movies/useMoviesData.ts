import { MovieFormData } from "@shared/types/types";
import {
  useCreateMovieMutation,
  useDeleteMovieMutation,
  useGetMoviesQuery,
  useUpdateMovieMutation,
} from "./api";
import { useMovieFilterSort } from "./useMovieFilterSort";

const EMPTY: MovieFormData[] = [];

export const useMoviesData = () => {
  const { data: movies = EMPTY, isLoading } = useGetMoviesQuery();
  const [createMovie] = useCreateMovieMutation();
  const [updateMovie] = useUpdateMovieMutation();
  const [deleteMovie] = useDeleteMovieMutation();

  const filterSort = useMovieFilterSort(movies);

  const handleAdd = async ({ _id: _, ...data }: MovieFormData) => {
    await createMovie(data).unwrap();
  };

  const handleEdit = async (id: string, { _id: _, ...data }: MovieFormData) => {
    await updateMovie({ id, data }).unwrap();
  };

  const handleDelete = (id: string) => {
    deleteMovie(id);
  };

  const handleToggleFavorite = ({ _id, ...data }: MovieFormData) => {
    if (!_id) return;
    updateMovie({ id: _id, data: { ...data, favorite: !data.favorite } });
  };

  return {
    ...filterSort,
    isLoading,
    handleAdd,
    handleEdit,
    handleDelete,
    handleToggleFavorite,
  };
};
