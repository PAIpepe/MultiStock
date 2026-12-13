import { useEffect, useState } from "react";
import { DEPOZITE } from "../depozite.js";
import styles from "./ProdusModal.module.css";

export default function ProdusTransferModal({
  produs,
  onTransfer,
  onClose,
}) {
  const depoziteDestinatie = DEPOZITE.filter((d) => d.id !== produs.locatia);
  const depozitSursa = DEPOZITE.find((d) => d.id === produs.locatia);

  const [destinatie, setDestinatie] = useState(
    depoziteDestinatie[0]?.id || ""
  );
  const [cantitate, setCantitate] = useState("1");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const cantNum = Number(cantitate);
  const cantValida =
    Number.isInteger(cantNum) && cantNum >= 1 && cantNum <= produs.cantitate;
  const depozitDestObj = DEPOZITE.find((d) => d.id === destinatie);
  const ramasa = cantValida ? produs.cantitate - cantNum : produs.cantitate;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!cantValida) {
      setError(`Introdu o cantitate între 1 și ${produs.cantitate}.`);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onTransfer(produs.id, {
        destinatie,
        cantitate: cantNum,
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className={styles.backdrop}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="transfer-modal-title"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h3 id="transfer-modal-title">⇄ Transferă stoc între depozite</h3>
            <p className={styles.subtitle}>
              <strong>{produs.titlu}</strong> • Disponibil în{" "}
              {depozitSursa?.oras || produs.locatia}:{" "}
              <strong>{produs.cantitate} buc.</strong>
            </p>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Închide"
          >
            ✕
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.field}>
            <label htmlFor="transfer-destinatie">Depozit destinație</label>
            <select
              id="transfer-destinatie"
              value={destinatie}
              onChange={(e) => setDestinatie(e.target.value)}
            >
              {depoziteDestinatie.map((dep) => (
                <option key={dep.id} value={dep.id}>
                  📍 {dep.nume} ({dep.oras})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.field}>
            <label htmlFor="transfer-cantitate">
              Cantitate de transferat (max. {produs.cantitate} buc.)
            </label>
            <input
              id="transfer-cantitate"
              type="number"
              min="1"
              max={produs.cantitate}
              step="1"
              value={cantitate}
              onChange={(e) => setCantitate(e.target.value)}
              required
            />

            <div className={styles.quickPills}>
              <button
                type="button"
                className={styles.quickPill}
                onClick={() => setCantitate("1")}
              >
                1 buc.
              </button>
              {produs.cantitate >= 2 && (
                <button
                  type="button"
                  className={styles.quickPill}
                  onClick={() =>
                    setCantitate(String(Math.floor(produs.cantitate / 2)))
                  }
                >
                  Jumătate ({Math.floor(produs.cantitate / 2)})
                </button>
              )}
              <button
                type="button"
                className={styles.quickPill}
                onClick={() => setCantitate(String(produs.cantitate))}
              >
                Tot stocul ({produs.cantitate})
              </button>
            </div>
          </div>

          {cantValida && (
            <div className={styles.previewBox}>
              {ramasa > 0 ? (
                <>
                  Rămân <strong>{ramasa} buc.</strong> în{" "}
                  {depozitSursa?.oras || produs.locatia}, iar{" "}
                  <strong>{cantNum} buc.</strong> se mută în{" "}
                  <strong>{depozitDestObj?.oras || destinatie}</strong>.
                </>
              ) : (
                <>
                  Se mută întregul stoc (<strong>{cantNum} buc.</strong>) din{" "}
                  {depozitSursa?.oras || produs.locatia} în{" "}
                  <strong>{depozitDestObj?.oras || destinatie}</strong>.
                </>
              )}
            </div>
          )}

          {error && <p className="error">{error}</p>}

          <div className={styles.footer}>
            <button
              type="button"
              className={styles.btnSecondary}
              onClick={onClose}
              disabled={submitting}
            >
              Anulează
            </button>
            <button
              type="submit"
              className={styles.btnPrimary}
              disabled={submitting || !cantValida}
            >
              {submitting ? "Se transferă..." : "Confirmă transferul"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}