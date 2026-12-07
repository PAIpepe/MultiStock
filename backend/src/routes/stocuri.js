import { Router } from "express";
import { pool } from "../db.js";
import { parseId, valideazaStoc } from "../validation.js";

const router = Router();

const DEMO_USER_ID = 1;

const SELECT_STOC = `
  SELECT s.id, s.titlu, s.locatia, s.cantitate, s.in_stoc,
         s.categorie_id, c.nume AS categorie_nume, s.created_at
  FROM stocuri s
  LEFT JOIN categorii c ON c.id = s.categorie_id
`;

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

async function loadStoc(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    res.status(400).json({ error: "Id invalid" });
    return null;
  }
  const stoc = await getStoc(id, DEMO_USER_ID);
  if (!stoc) {
    res.status(404).json({ error: "Produsul nu există" });
    return null;
  }
  return stoc;
}

router.get("/", async (req, res) => {
  const [rows] = await pool.query(
    `${SELECT_STOC} WHERE s.user_id = ? ORDER BY s.in_stoc DESC, s.created_at DESC, s.id DESC`,
    [DEMO_USER_ID]
  );
  res.json(rows.map(mapStoc));
});

router.get("/:id", async (req, res) => {
  const stoc = await loadStoc(req, res);
  if (stoc) res.json(stoc);
});

router.post("/", async (req, res) => {
  const { erori, date } = valideazaStoc(req.body ?? {});
  if (erori.length > 0) {
    return res.status(400).json({ error: erori.join("; ") });
  }

  const [result] = await pool.query(
    `INSERT INTO stocuri (user_id, categorie_id, titlu, locatia, cantitate, in_stoc)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      DEMO_USER_ID,
      date.categorie_id,
      date.titlu,
      date.locatia,
      date.cantitate,
      date.in_stoc,
    ]
  );

  res.status(201).json(await getStoc(result.insertId, DEMO_USER_ID));
});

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
    [...coloane.map((col) => date[col]), stoc.id, DEMO_USER_ID]
  );

  res.json(await getStoc(stoc.id, DEMO_USER_ID));
});

router.delete("/:id", async (req, res) => {
  const stoc = await loadStoc(req, res);
  if (!stoc) return;

  await pool.query("DELETE FROM stocuri WHERE id = ? AND user_id = ?", [
    stoc.id,
    DEMO_USER_ID,
  ]);
  res.status(204).end();
});

export default router;