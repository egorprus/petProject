import { Link, isRouteErrorResponse, useRouteError } from "react-router-dom";
import { DefaultUrls } from "@shared/types/enums";
import styles from "./style.module.scss";

// Used both as the "*" route (unknown URL) and as the router errorElement (render/loader errors)
export const NotFoundPage = () => {
  const error = useRouteError();
  const isCrash = error !== undefined && !(isRouteErrorResponse(error) && error.status === 404);

  return (
    <section className={styles.page}>
      <h1>{isCrash ? "Что-то пошло не так" : "Страница не найдена"}</h1>
      <p>
        {isCrash
          ? "Произошла ошибка. Попробуйте обновить страницу."
          : "Такой страницы нет или она была удалена."}
      </p>
      <Link to={`/${DefaultUrls.main}`}>На главную</Link>
    </section>
  );
};
