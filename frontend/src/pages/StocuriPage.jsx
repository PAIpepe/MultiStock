import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ProdusList from "../components/ProdusList.jsx";
import ProdusForm from "../components/ProdusForm.jsx";
import ProdusEditModal from "../components/ProdusEditModal.jsx";
import ProdusTransferModal from "../components/ProdusTransferModal.jsx";
import {
  createStoc,
  deleteStoc,
  fetchCategorii,
  fetchStocuri,
  transferStoc,
  updateStoc,
} from "../api.js";
import { DEPOZITE } from "../depozite.js";
import styles from "./StocuriPage.module.css";

export default function StocuriPage() {
  const [stocuri, setStocuri] = useState([]);
  const [categorii, setCategorii] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [editingProdus, setEditingProdus] = useState(null);
  const [transferringProdus, setTransferringProdus] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const dropdownRef = useRef(null);

  const filtruLocatie = searchParams.get("depozit");

  useEffect(() => {
    let ignore = false;

    async function load() {
      try {
        const [stocuriData, categoriiData] = await Promise.all([
          fetchStocuri(),
          fetchCategorii(),
        ]);
        if (!ignore) {
          setStocuri(stocuriData);
          setCategorii(categoriiData);
        }
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }

    function handleKeyDown(e) {
      if (e.key === "Escape") setDropdownOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  async function handleAdd(produs) {
    const creat = await createStoc(produs);
    setStocuri((prev) => [creat, ...prev]);
  }

  async function handleToggle(id) {
    const produs = stocuri.find((p) => p.id === id);
    try {
      const actualizat = await updateStoc(id, { in_stoc: !produs.in_stoc });
      setStocuri((prev) => prev.map((p) => (p.id === id ? actualizat : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleEditSave(id, changes) {
    const actualizat = await updateStoc(id, changes);
    setStocuri((prev) => prev.map((p) => (p.id === id ? actualizat : p)));
  }

  async function handleTransferSubmit(id, payload) {
    const result = await transferStoc(id, payload);
    setStocuri((prev) => {
      let next = result.sursa
        ? prev.map((p) => (p.id === result.sursaId ? result.sursa : p))
        : prev.filter((p) => p.id !== result.sursaId);

      const existsInDest = next.some((p) => p.id === result.destinatie.id);
      if (existsInDest) {
        next = next.map((p) =>
          p.id === result.destinatie.id ? result.destinatie : p
        );
      } else {
        next = [result.destinatie, ...next];
      }
      return next;
    });
  }

  async function handleDelete(id) {
    try {
      await deleteStoc(id);
      setStocuri((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSelectDepozit(depozitId) {
    if (depozitId) {
      setSearchParams({ depozit: depozitId });
    } else {
      setSearchParams({});
    }
    setDropdownOpen(false);
  }

  const totalProduse = stocuri.length;
  const inStocProduse = stocuri.filter((p) => p.in_stoc).length;
  const epuizateProduse = totalProduse - inStocProduse;

  const depozitActiv = DEPOZITE.find((d) => d.id === filtruLocatie);

  const produseFiltrate = filtruLocatie
    ? stocuri.filter((p) => p.locatia === filtruLocatie)
    : stocuri;

  return (
    <div className={styles.page}>
      <div className={styles.statsBar}>
        <div className={styles.statPill}>
          <span className={styles.statLabel}>Total produse</span>
          <span className={styles.statValue}>{totalProduse}</span>
        </div>
        <div className={`${styles.statPill} ${styles.statSuccess}`}>
          <span className={styles.statLabel}>În stoc</span>
          <span className={styles.statValue}>{inStocProduse}</span>
        </div>
        <div className={`${styles.statPill} ${styles.statWarning}`}>
          <span className={styles.statLabel}>Epuizate</span>
          <span className={styles.statValue}>{epuizateProduse}</span>
        </div>
        <div className={styles.statPill}>
          <span className={styles.statLabel}>Depozite active</span>
          <span className={styles.statValue}>{DEPOZITE.length} județe</span>
        </div>
      </div>

      <div className={styles.grid}>
        <section className="panel">
          <h2>➕ Adaugă produs nou</h2>
          <p className="panel-desc">
            Completează detaliile pentru a distribui un produs într-unul din depozitele județene.
          </p>
          <ProdusForm onAdd={handleAdd} categorii={categorii} />
        </section>

        <section className="panel">
          <div className={styles.panelHeader}>
            <div>
              <h2>📋 Inventar complet</h2>
              <p className="panel-desc">
                {filtruLocatie
                  ? `Filtrat după ${depozitActiv?.nume || filtruLocatie} (${produseFiltrate.length} produse)`
                  : `${totalProduse} produse în cele ${DEPOZITE.length} depozite (${inStocProduse} în stoc)`}
              </p>
            </div>

            <div className={styles.headerActions}>
              {filtruLocatie && (
                <button
                  type="button"
                  className="btn-reset"
                  onClick={() => handleSelectDepozit(null)}
                >
                  ✕ Arată toate
                </button>
              )}

              <div className={styles.filterWrapper} ref={dropdownRef}>
                <button
                  type="button"
                  className={`${styles.filterBtn} ${
                    filtruLocatie ? styles.filterBtnActive : ""
                  }`}
                  onClick={() => setDropdownOpen((prev) => !prev)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="listbox"
                >
                  <span>⚙️ {depozitActiv ? depozitActiv.nume : "Filtrează"}</span>
                  <span
                    className={`${styles.chevron} ${
                      dropdownOpen ? styles.chevronOpen : ""
                    }`}
                  >
                    ▾
                  </span>
                </button>

                {dropdownOpen && (
                  <div className={styles.dropdownMenu} role="listbox">
                    <button
                      type="button"
                      className={`${styles.dropdownItem} ${
                        !filtruLocatie ? styles.dropdownItemActive : ""
                      }`}
                      onClick={() => handleSelectDepozit(null)}
                    >
                      <span>Toate depozitele</span>
                      <span className={styles.itemCount}>{totalProduse}</span>
                    </button>

                    <div className={styles.dropdownDivider} />

                    {DEPOZITE.map((dep) => {
                      const count = stocuri.filter(
                        (p) => p.locatia === dep.id
                      ).length;
                      const isActive = filtruLocatie === dep.id;

                      return (
                        <button
                          key={dep.id}
                          type="button"
                          className={`${styles.dropdownItem} ${
                            isActive ? styles.dropdownItemActive : ""
                          }`}
                          onClick={() => handleSelectDepozit(dep.id)}
                        >
                          <span>📍 {dep.nume}</span>
                          <span className={styles.itemCount}>{count}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {loading && (
            <p className="info" data-testid="loading">
              Se încarcă lista de produse...
            </p>
          )}

          {error && (
            <p className="error" data-testid="error">
              Nu am putut încărca datele: {error}. Rulează serverul din{" "}
              <code>backend/</code>?
            </p>
          )}

          {!loading && !error && (
            <ProdusList
              produse={produseFiltrate}
              onToggle={handleToggle}
              onEdit={setEditingProdus}
              onTransfer={setTransferringProdus}
              onDelete={handleDelete}
            />
          )}
        </section>
      </div>

      {editingProdus && (
        <ProdusEditModal
          produs={editingProdus}
          categorii={categorii}
          onSave={handleEditSave}
          onClose={() => setEditingProdus(null)}
        />
      )}

      {transferringProdus && (
        <ProdusTransferModal
          produs={transferringProdus}
          onTransfer={handleTransferSubmit}
          onClose={() => setTransferringProdus(null)}
        />
      )}
    </div>
  );
}