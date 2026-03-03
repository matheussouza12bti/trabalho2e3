const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json());

app.get("/produtos", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nome, categoria, descricao, created_at FROM produtos_samuk ORDER BY id DESC"
    );
    res.status(200).json(rows);
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    res.status(500).json({ mensagem: "Erro ao buscar produtos." });
  }
});

app.post("/produtos", async (req, res) => {
  const { nome, categoria, descricao } = req.body;

  if (!nome || !categoria) {
    return res
      .status(400)
      .json({ mensagem: "Campos obrigatorios: nome e categoria." });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO produtos_samuk (nome, categoria, descricao) VALUES (?, ?, ?)",
      [nome, categoria, descricao || null]
    );

    res.status(201).json({
      mensagem: "Item cadastrado com sucesso.",
      id: result.insertId
    });
  } catch (error) {
    console.error("Erro ao cadastrar produto:", error);
    res.status(500).json({ mensagem: "Erro ao cadastrar produto." });
  }
});

app.delete("/produtos/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ mensagem: "ID invalido." });
  }

  try {
    const [result] = await pool.query(
      "DELETE FROM produtos_samuk WHERE id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensagem: "Item nao encontrado." });
    }

    res.status(200).json({ mensagem: "Item apagado com sucesso." });
  } catch (error) {
    console.error("Erro ao apagar produto:", error);
    res.status(500).json({ mensagem: "Erro ao apagar produto." });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
