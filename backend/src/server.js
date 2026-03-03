const express = require("express");
const cors = require("cors");
const path = require("path");
const pool = require("./db");

const app = express();
const PORT = Number(process.env.PORT || 3000);
const fallbackItens = [];
let fallbackNextId = 1;
let fallbackAvisado = false;

app.use(cors());
app.use(express.json());
app.use(express.static(path.resolve(__dirname, "../../frontend")));

function erroConexaoBanco(error) {
  return (
    error &&
    (error.code === "ECONNREFUSED" ||
      error.code === "ER_ACCESS_DENIED_ERROR" ||
      error.code === "ENOTFOUND")
  );
}

function avisarFallback(error) {
  if (fallbackAvisado) return;
  fallbackAvisado = true;
  console.warn(
    "Banco indisponivel. Usando armazenamento temporario em memoria.",
    error.code ? `Codigo: ${error.code}` : ""
  );
}

app.get("/produtos", async (_req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT id, nome, categoria, preco, descricao, created_at FROM produtos_samuk ORDER BY id DESC"
    );
    res.status(200).json(rows);
  } catch (error) {
    if (erroConexaoBanco(error)) {
      avisarFallback(error);
      return res.status(200).json(fallbackItens);
    }
    console.error("Erro ao buscar produtos:", error);
    res.status(500).json({ mensagem: "Erro ao buscar produtos." });
  }
});

app.post("/produtos", async (req, res) => {
  const { nome, categoria, preco, descricao } = req.body;
  const precoNumero = Number(preco);

  if (!nome || !categoria || !Number.isFinite(precoNumero) || precoNumero < 0) {
    return res.status(400).json({
      mensagem: "Campos obrigatorios: nome, categoria e preco valido."
    });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO produtos_samuk (nome, categoria, preco, descricao) VALUES (?, ?, ?, ?)",
      [nome, categoria, precoNumero, descricao || null]
    );

    res.status(201).json({
      mensagem: "Item cadastrado com sucesso.",
      id: result.insertId
    });
  } catch (error) {
    if (erroConexaoBanco(error)) {
      avisarFallback(error);
      const novoItem = {
        id: fallbackNextId++,
        nome,
        categoria,
        preco: precoNumero,
        descricao: descricao || null,
        created_at: new Date().toISOString()
      };
      fallbackItens.unshift(novoItem);
      return res.status(201).json({
        mensagem: "Item cadastrado com sucesso (modo temporario).",
        id: novoItem.id
      });
    }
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
    if (erroConexaoBanco(error)) {
      avisarFallback(error);
      const index = fallbackItens.findIndex((item) => item.id === id);
      if (index === -1) {
        return res.status(404).json({ mensagem: "Item nao encontrado." });
      }
      fallbackItens.splice(index, 1);
      return res.status(200).json({ mensagem: "Item apagado com sucesso." });
    }
    console.error("Erro ao apagar produto:", error);
    res.status(500).json({ mensagem: "Erro ao apagar produto." });
  }
});

app.get("/", (_req, res) => {
  res.sendFile(path.resolve(__dirname, "../../frontend/lista.html"));
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
