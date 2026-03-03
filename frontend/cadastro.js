const API_URL = "http://localhost:3000/produtos";
const form = document.getElementById("form-item");
const mensagem = document.getElementById("mensagem");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const dados = {
    nome: form.nome.value.trim(),
    categoria: form.categoria.value.trim(),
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

    const resultado = await resposta.json();

    if (!resposta.ok) {
      throw new Error(resultado.mensagem || "Erro ao cadastrar.");
    }

    mensagem.textContent = `${resultado.mensagem} ID: ${resultado.id}`;
    form.reset();
  } catch (error) {
    mensagem.textContent = `Erro: ${error.message}`;
  }
});
