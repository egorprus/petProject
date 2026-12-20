import { useEffect, useState } from "react";
import { EmailForm } from "./Email";

export type User = { id: number; name: string; email: string };

const USERS: User[] = [
  { id: 1, name: "Anna Petrova", email: "anna@mail.com" },
  { id: 2, name: "Andrey Ivanov", email: "andrey@mail.com" },
  { id: 3, name: "Boris Smirnov", email: "boris@mail.com" },
  { id: 4, name: "Elena Kuznetsova", email: "elena@mail.com" },
  { id: 5, name: "Ivan Sokolov", email: "ivan@mail.com" },
];

export function searchUsers(
  query: string,
  signal?: AbortSignal,
): Promise<User[]> {
  return new Promise((resolve, reject) => {
    const delay = 200 + Math.random() * 1000;
    const timer = setTimeout(() => {
      if (Math.random() < 0.15) return reject(new Error("Network error"));
      const q = query.toLowerCase();
      resolve(USERS.filter((u) => u.name.toLowerCase().includes(q)));
    }, delay);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

export const TrainingPage = () => {
  const [search, setSearch] = useState("");
  const [currentUsers, setCurrentUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000);
    return () => clearInterval(id);
  }, []);
  console.log(count)
  useEffect(() => {
    console.log(count);
  }, [count])
  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    const timer = setTimeout(() => {
      if (search.trim()) {
        getUsers(controller.signal);
      } else {
        setCurrentUsers([]);
        setIsLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search]);

  const getUsers: (signal?: AbortSignal) => void = async (signal) => {
    try {
      const res = await searchUsers(search, signal);
      console.log(res);
      setCurrentUsers(res);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setRequestError(true);
      setCurrentUsers([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClickRetry = () => {
    setRequestError(false);
    getUsers();
  };

  return (
    <div>
      <EmailForm onSubmit={() => console.log('submit')} />
      <div>
        <input
          type="search"
          name="name"
          onChange={(e) => setSearch(e.target.value)}
        />
        {requestError && <button onClick={handleClickRetry}>retry</button>}
      </div>
      {isLoading ? (
        <p>loading</p>
      ) : currentUsers.length ? (
        <ul>
          {currentUsers.map((user) => (
            <li key={user.id}>
              {user.id}
              <span>{user.name}</span>
              <p>{user.email}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div>{search ? requestError ? 'ошибка, повторите запрос' : "ничего не найдено" : "Начните вводить"}</div>
      )}
    </div>
  );
};
