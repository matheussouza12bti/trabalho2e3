const API_BASE =
  window.location.origin.includes("localhost:3000") ||
  window.location.origin.includes("127.0.0.1:3000")
    ? ""
    : "http://localhost:3000";
const API_URL = `${API_BASE}/produtos`;
const form = document.getElementById("form-item");
const mensagem = document.getElementById("mensagem");

async function lerResposta(resposta) {
  const texto = await resposta.text();
  if (!texto) return {};

  try {
    return JSON.parse(texto);
  } catch (_erro) {
    return { mensagem: "Resposta invalida do servidor." };
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const dados = {
    nome: form.nome.value.trim(),
    categoria: form.categoria.value.trim(),
    preco: Number(form.preco.value),
    descricao: form.descricao.value.trim()
  };

  mensagem.textContent = "Enviando...";

  try {
    const resposta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(dados)
    });

    const resultado = await lerResposta(resposta);

    if (!resposta.ok) {
      throw new Error(
        resultado.mensagem || `Erro ao cadastrar (HTTP ${resposta.status}).`
      );
    }

    mensagem.textContent = `${resultado.mensagem} ID: ${resultado.id}`;
    form.reset();
  } catch (error) {
    mensagem.textContent = `Erro: ${error.message}`;
  }
});
