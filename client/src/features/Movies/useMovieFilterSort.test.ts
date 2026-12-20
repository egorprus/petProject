import { act, renderHook } from "@testing-library/react";
import { MovieGenre } from "@shared/types/enums";
import { MovieFormData } from "@shared/types/types";
import { useMovieFilterSort } from "./useMovieFilterSort";

const movie = (title: string, extra: Partial<MovieFormData> = {}): MovieFormData => ({
  _id: title,
  title,
  genre: MovieGenre.drama,
  rating: "",
  notWatched: false,
  isSeries: false,
  favorite: false,
  ...extra,
});

const MOVIES = [
  movie("Interstellar", { genre: MovieGenre.sciFi, rating: "9", favorite: true }),
  movie("Amelie", { genre: MovieGenre.comedy, rating: "8" }),
  movie("Dark", { genre: MovieGenre.sciFi, rating: "10", isSeries: true }),
  movie("Unseen", { notWatched: true }),
];

const titles = (movies: MovieFormData[]) => movies.map((m) => m.title);

describe("useMovieFilterSort", () => {
  it("sorts by title ascending by default", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    expect(titles(result.current.movies)).toEqual(["Amelie", "Dark", "Interstellar", "Unseen"]);
  });

  it("sorts by rating numerically, unrated as 0", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => result.current.setSortBy("rating"));
    // "10" must come after "9", which string sort would get wrong
    expect(titles(result.current.movies)).toEqual(["Unseen", "Amelie", "Interstellar", "Dark"]);
  });

  it("reverses the order for desc", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => result.current.setSortDir("desc"));
    expect(titles(result.current.movies)).toEqual(["Unseen", "Interstellar", "Dark", "Amelie"]);
  });

  it("filters by genre", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => result.current.setFilterGenre(MovieGenre.sciFi));
    expect(titles(result.current.movies)).toEqual(["Dark", "Interstellar"]);
  });

  it("filters by type: movies vs series", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => result.current.setFilterType("series"));
    expect(titles(result.current.movies)).toEqual(["Dark"]);
    act(() => result.current.setFilterType("movie"));
    expect(titles(result.current.movies)).toEqual(["Amelie", "Interstellar", "Unseen"]);
  });

  it("combines filters and toggles favorites only", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => {
      result.current.setFilterGenre(MovieGenre.sciFi);
      result.current.toggleFavoriteOnly();
    });
    expect(titles(result.current.movies)).toEqual(["Interstellar"]);
    act(() => result.current.toggleFavoriteOnly());
    expect(titles(result.current.movies)).toEqual(["Dark", "Interstellar"]);
  });

  it("filters by exact rating", () => {
    const { result } = renderHook(() => useMovieFilterSort(MOVIES));
    act(() => result.current.setFilterRating("8"));
    expect(titles(result.current.movies)).toEqual(["Amelie"]);
  });
});
