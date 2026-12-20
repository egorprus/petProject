import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { useUpdateHiddenPagesMutation } from "@features/auth/authApi";
import { getErrorMessage } from "@shared/api/getErrorMessage";
import { ButtonTypes } from "@shared/types/enums";
import { UserData } from "@shared/types/types";
import { DefaultButton } from "@shared/ui/Buttons/DefaultButtons/DefaultButtons";
import { CheckboxField } from "@shared/ui/Fields/Checkbox/CheckboxField";
import { useGetPagesQuery } from "./api";
import styles from "./style.module.scss";

interface Props {
  user: UserData;
}

// page key -> checked (shown in nav)
type PagesFormData = Record<string, boolean>;

export const PagesSettings = ({ user }: Props) => {
  const { data: pages, error: loadError } = useGetPagesQuery();
  const [updateHiddenPages] = useUpdateHiddenPagesMutation();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, isDirty, dirtyFields },
  } = useForm<PagesFormData>();

  useEffect(() => {
    if (!pages) return;
    reset(Object.fromEntries(pages.map(({ key }) => [key, !user.hiddenPage?.includes(key)])));
    // Only when the page list arrives; after saving the form already holds the actual values
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages, reset]);

  const onSubmit: SubmitHandler<PagesFormData> = async (data) => {
    if (!pages) return;
    setError("");
    setSaved(false);
    try {
      const hiddenPage = pages.filter(({ key }) => !data[key]).map(({ key }) => key);
      // The updated user lands in the store via authSlice; the header nav refetches via tag
      await updateHiddenPages(hiddenPage).unwrap();
      // Saved values become the new baseline, so the "changed" marks disappear
      reset(data);
      setSaved(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const shownError = error || (loadError ? getErrorMessage(loadError) : "");

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
      <h2 className={styles.formTitle}>Страницы в меню</h2>
      <div className={styles.checkboxList}>
        {(pages ?? []).map(({ key, name }) => (
          <div key={key} className={dirtyFields[key] ? styles.changed : undefined}>
            <CheckboxField label={name} register={register(key)} />
          </div>
        ))}
      </div>
      {shownError && <p className={styles.error}>{shownError}</p>}
      {isDirty && <p className={styles.unsaved}>Есть несохранённые изменения</p>}
      {saved && !isDirty && <p className={styles.success}>Настройки сохранены</p>}
      <DefaultButton
        type={ButtonTypes.submit}
        label="Сохранить"
        disabled={isSubmitting || !isDirty}
      />
    </form>
  );
};
