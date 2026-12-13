import { useEffect, useState } from "react";
import { DEPOZITE } from "../depozite.js";
import styles from "./ProdusModal.module.css";

export default function ProdusEditModal({
  produs,
  categorii,
  onSave,
  onClose,
}) {
  const [titlu, setTitlu] = useState(produs.titlu);
  const [locatia, setLocatia] = useState(produs.locatia);
  const [categorieId, setCategorieId] = useState(
    produs.categorie_id != null ? String(produs.categorie_id) : ""
  );
  const [cantitate, setCantitate] = useState(String(produs.cantitate));
  const [inStoc, setInStoc] = useState(Boolean(produs.in_stoc));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    const titluCurat = titlu.trim();
    const cantNum = Number(cantitate);

    if (!titluCurat) {
      setError("Titlul produsului este obligatoriu.");
      return;
    }
    if (!Number.isInteger(cantNum) || cantNum < 0) {
      setError("Cantitatea trebuie să fie un număr întreg ≥ 0.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await onSave(produs.id, {
        titlu: titluCurat,
        locatia,
        categorie_id: categorieId === "" ? null : Number(categorieId),
        cantitate: cantNum,
        in_stoc: cantNum === 0 ? false : inStoc,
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
      aria-labelledby="edit-modal-title"
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div>
            <h3 id="edit-modal-title">✎ Editează produs</h3>
            <p className={styles.subtitle}>ID #{produs.id}</p>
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
            <label htmlFor="edit-titlu">Denumire produs</label>
            <input
              id="edit-titlu"
              type="text"
              value={titlu}
              onChange={(e) => setTitlu(e.target.value)}
              required
            />
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="edit-locatia">Depozit</label>
              <select
                id="edit-locatia"
                value={locatia}
                onChange={(e) => setLocatia(e.target.value)}
              >
                {DEPOZITE.map((dep) => (
                  <option key={dep.id} value={dep.id}>
                    {dep.nume}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label htmlFor="edit-categorie">Categorie</label>
              <select
                id="edit-categorie"
                value={categorieId}
                onChange={(e) => setCategorieId(e.target.value)}
              >
                <option value="">Fără categorie</option>
                {categorii.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nume}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.row}>
            <div className={styles.field}>
              <label htmlFor="edit-cantitate">Cantitate (buc.)</label>
              <input
                id="edit-cantitate"
                type="number"
                min="0"
                step="1"
                value={cantitate}
                onChange={(e) => setCantitate(e.target.value)}
                required
              />
            </div>

            <div className={styles.field} style={{ justifyContent: "flex-end" }}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={Number(cantitate) === 0 ? false : inStoc}
                  disabled={Number(cantitate) === 0}
                  onChange={(e) => setInStoc(e.target.checked)}
                />
                <span>Disponibil în stoc</span>
              </label>
            </div>
          </div>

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
              disabled={submitting}
            >
              {submitting ? "Se salvează..." : "Salvează modificările"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}