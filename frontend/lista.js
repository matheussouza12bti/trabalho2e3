const API_URL = "http://localhost:3000/produtos";
const lista = document.getElementById("lista-itens");
const botaoRecarregar = document.getElementById("recarregar");

async function carregarItens() {
  lista.innerHTML = "<li>Carregando...</li>";

  try {
    const resposta = await fetch(API_URL);
    const itens = await resposta.json();

    if (!resposta.ok) {
      throw new Error(itens.mensagem || "Falha ao carregar itens.");
    }

    if (!itens.length) {
      lista.innerHTML = "<li>Nenhum item cadastrado ainda.</li>";
      return;
    }

    lista.innerHTML = "";
    itens.forEach((item) => {
      const li = document.createElement("li");
      li.textContent = `${item.id} - ${item.nome} (${item.categoria})${
        item.descricao ? ` | ${item.descricao}` : ""
      }`;
      lista.appendChild(li);
    });
  } catch (error) {
    lista.innerHTML = `<li>Erro: ${error.message}</li>`;
  }
}

botaoRecarregar.addEventListener("click", carregarItens);
carregarItens();
