import { Modal } from "@shared/ui/Modal/Modal";
import { IconButton } from "@shared/ui/IconButton/IconButton";
import { useModal } from "@shared/ui/Modal/useModal";
import { ButtonTypes } from "@shared/types/enums";
import { DefaultButton } from "@shared/ui/Buttons/DefaultButtons/DefaultButtons";
import { useGetShareLinkQuery, useRegenerateShareLinkMutation } from "@features/Movies/api";
import { useState } from "react";
import { FaShareAlt } from "react-icons/fa";
import styles from "./style.module.scss";

export const ShareMoviesLink = () => {
  const modal = useModal();
  const [copied, setCopied] = useState(false);
  // Fetched only once the modal is opened, then served from cache
  const { data, isFetching } = useGetShareLinkQuery(undefined, { skip: !modal.isOpen });
  const [regenerate, { isLoading: isRegenerating }] = useRegenerateShareLinkMutation();

  const shareToken = data?.shareToken;
  const shareUrl = shareToken ? `${window.location.origin}/movies/shared/${shareToken}` : "";
  const isLoading = isFetching || isRegenerating;

  const handleOpen = () => {
    setCopied(false);
    modal.open();
  };

  const handleRegenerate = () => {
    setCopied(false);
    regenerate();
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
  };

  return (
    <>
      <IconButton onClick={handleOpen} title="Поделиться">
        <FaShareAlt size={18} />
      </IconButton>

      <Modal isOpen={modal.isOpen} onClose={modal.close}>
        <div className={styles.form}>
          <p>Ссылка на просмотр каталога фильмов (без возможности редактирования):</p>
          {isLoading || !shareUrl ? (
            <p>Загрузка...</p>
          ) : (
            <>
              <input
                className={styles.shareInput}
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
              />
              <div className={styles.shareActions}>
                <DefaultButton
                  type={ButtonTypes.button}
                  label={copied ? "Скопировано" : "Копировать"}
                  handleClick={handleCopy}
                />
                <DefaultButton
                  type={ButtonTypes.button}
                  label="Обновить ссылку"
                  handleClick={handleRegenerate}
                />
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
};
