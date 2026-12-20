import { ButtonHTMLAttributes } from "react";
import styles from "./style.module.scss";

type Props = ButtonHTMLAttributes<HTMLButtonElement>;

// Square icon-only button. type="button" by default so it never submits a surrounding form.
export const IconButton = ({ className, type = "button", ...rest }: Props) => (
  <button
    {...rest}
    type={type}
    className={className ? `${styles.iconButton} ${className}` : styles.iconButton}
  />
);
