import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaStoc } from "../validation.js";

const router = Router();
const LOCATII_VALIDE = ["bucuresti", "cluj", "timisoara", "pitesti", "iasi"];

// Regula de proprietate: fiecare interogare filtrează după req.user.id,
// adică după id-ul din token, niciodată după un user_id trimis de client.

// JOIN cu categorii, ca răspunsul să conțină și numele categoriei
const SELECT_STOC = `
  SELECT s.id, s.titlu, s.locatia, s.cantitate, s.in_stoc,
         s.categorie_id, c.nume AS categorie_nume, s.created_at
  FROM stocuri s
  LEFT JOIN categorii c ON c.id = s.categorie_id
`;

// MariaDB întoarce BOOLEAN ca 0 sau 1
function mapStoc(row) {
  return { ...row, in_stoc: Boolean(row.in_stoc) };
}

async function getStoc(id, userId) {
  const [rows] = await pool.query(
    `${SELECT_STOC} WHERE s.id = ? AND s.user_id = ?`,
    [id, userId]
  );
  return rows.length ? mapStoc(rows[0]) : null;
}

// Validează :id și încarcă elementul utilizatorului curent, sau răspunde cu 400 / 404
async function loadStoc(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const stoc = await getStoc(id, req.user.id);
  if (!stoc) {
    res.status(404).json({ error: "Produsul nu există" });
    return null;
  }
  return stoc;
}

// GET /stocuri
router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_STOC} WHERE s.user_id = ? ORDER BY s.in_stoc DESC, s.created_at DESC, s.id DESC`,
    [req.user.id]
  );
  res.json(rows.map(mapStoc));
});

// GET /stocuri/:id
router.get("/:id", async (req, res) => {
  const stoc = await loadStoc(req, res);
  if (stoc) res.json(stoc);
});

// POST /stocuri
router.post("/", async (req, res) => {
  const { erori, date } = valideazaStoc(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const [result] = await pool.query(
    `INSERT INTO stocuri (user_id, categorie_id, titlu, locatia, cantitate, in_stoc)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.user.id, date.categorie_id, date.titlu, date.locatia, date.cantitate, date.in_stoc]
  );
  res.status(201).json(await getStoc(result.insertId, req.user.id));
});

// PATCH /stocuri/:id
router.patch("/:id", async (req, res) => {
  const stoc = await loadStoc(req, res);
  if (!stoc) return;

  const { erori, date } = valideazaStoc(req.body ?? {}, { partial: true });
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const coloane = Object.keys(date);
  if (coloane.length === 0) {
    return res.status(400).json({ error: "Nimic de actualizat" });
  }

  const set = coloane.map((col) => `${col} = ?`).join(", ");
  await pool.query(
    `UPDATE stocuri SET ${set} WHERE id = ? AND user_id = ?`,
    [...coloane.map((col) => date[col]), stoc.id, req.user.id]
  );
  res.json(await getStoc(stoc.id, req.user.id));
});

// POST /stocuri/:id/transfer — mută o cantitate parțială sau totală în alt depozit al utilizatorului
router.post("/:id/transfer", async (req, res, next) => {
  const stoc = await loadStoc(req, res);
  if (!stoc) return;

  const { destinatie, cantitate } = req.body ?? {};

  if (!LOCATII_VALIDE.includes(destinatie)) {
    return res.status(400).json({ error: "Depozit destinație invalid." });
  }
  if (destinatie === stoc.locatia) {
    return res.status(400).json({ error: "Depozitul destinație trebuie să fie diferit de cel sursă." });
  }

  const cant = Number(cantitate);
  if (!Number.isInteger(cant) || cant < 1) {
    return res.status(400).json({ error: "Cantitatea de transferat trebuie să fie minim 1." });
  }
  if (cant > stoc.cantitate) {
    return res.status(400).json({ error: `Poți transfera maximum ${stoc.cantitate} bucăți.` });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existente] = await conn.query(
      `SELECT id FROM stocuri
       WHERE user_id = ? AND titlu = ? AND locatia = ? AND categorie_id <=> ?
       LIMIT 1`,
      [req.user.id, stoc.titlu, destinatie, stoc.categorie_id]
    );

    let destId;
    if (existente.length > 0) {
      destId = existente[0].id;
      await conn.query(
        "UPDATE stocuri SET cantitate = cantitate + ?, in_stoc = true WHERE id = ? AND user_id = ?",
        [cant, destId, req.user.id]
      );
    } else {
      const [ins] = await conn.query(
        `INSERT INTO stocuri (user_id, titlu, locatia, cantitate, in_stoc, categorie_id)
         VALUES (?, ?, ?, ?, true, ?)`,
        [req.user.id, stoc.titlu, destinatie, cant, stoc.categorie_id]
      );
      destId = ins.insertId;
    }

    const ramasa = stoc.cantitate - cant;
    if (ramasa > 0) {
      await conn.query(
        "UPDATE stocuri SET cantitate = ? WHERE id = ? AND user_id = ?",
        [ramasa, stoc.id, req.user.id]
      );
    } else {
      await conn.query(
        "DELETE FROM stocuri WHERE id = ? AND user_id = ?",
        [stoc.id, req.user.id]
      );
    }

    await conn.commit();

    const sursaActualizata = ramasa > 0 ? await getStoc(stoc.id, req.user.id) : null;
    const destActualizata = await getStoc(destId, req.user.id);

    res.json({
      sursaId: stoc.id,
      sursa: sursaActualizata,
      destinatie: destActualizata,
    });
  } catch (err) {
    await conn.rollback();
    next(err);
  } finally {
    conn.release();
  }
});

// DELETE /stocuri/:id
router.delete("/:id", async (req, res) => {
  const stoc = await loadStoc(req, res);
  if (!stoc) return;

  await pool.query(
    "DELETE FROM stocuri WHERE id = ? AND user_id = ?",
    [stoc.id, req.user.id]
  );
  res.status(204).end();
});

export default router;