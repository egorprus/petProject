import styles from "./style.module.scss";
import { MonthReceivedTotal } from "@features/Bank/MonthReceivedTotal";
import { BankActionAdd } from "@features/Bank/BankActionAdd";
import { BankList } from "@features/Bank/BankList";
import { useBankData } from "@features/Bank/useBankData";
import { Spinner } from "@shared/ui/Spinner/Spinner";

export const BankPage = () => {
  const { isLoading, allItems, grouped, totalExpected, handleAdd, handleEdit, handleDelete } =
    useBankData();

  if (isLoading) {
    return <Spinner />;
  }

  return (
    <section className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleRow}>
          <h1>Bank</h1>
          <BankActionAdd onSubmit={handleAdd} />
        </div>
        <div className={styles.totals}>
          <p>Total expected: <strong>${totalExpected}</strong></p>
          <p>
            Total received:{" "}
            <MonthReceivedTotal items={allItems} />
          </p>
        </div>
      </div>

      <BankList grouped={grouped} onEdit={handleEdit} onDelete={handleDelete} />
    </section>
  );
};
