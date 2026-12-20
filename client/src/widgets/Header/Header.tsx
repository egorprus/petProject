import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "@app/store";
import { useLogout } from "@features/auth/useLogout";
import { useGetPagesQuery } from "@features/Profile/api";
import { UserStatus } from "@shared/types/enums";
import { Navigation } from "@shared/ui/Navigation/Navigation";
import { Profile } from "./components/Profile";
import styles from "./style.module.scss";

export const Header = () => {
  const onLogout = useLogout();
  const status = useSelector((state: RootState) => state.user.status);
  const isAuth = status === UserStatus.success;

  // Refetched automatically when hidden pages are saved (tag "Pages")
  const { data: pages } = useGetPagesQuery(true, { skip: !isAuth });
  const navList = useMemo(
    () => (pages ?? []).map(({ key, name }) => ({ name, path: `/${key}` })),
    [pages]
  );

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link className={styles.headerLogo} to="/">
          <span className={styles.headerLogoBadge}>EP</span>
          <span className={styles.headerLogoName}>Egor Prus</span>
        </Link>
        {isAuth && (
          <div className={styles.headerNav}>
            <Navigation navigationList={navList} />
          </div>
        )}
        <Profile onLogout={onLogout} />
      </div>
    </header>
  );
};
