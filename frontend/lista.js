const API_BASE =
  window.location.origin.includes("localhost:3000") ||
  window.location.origin.includes("127.0.0.1:3000")
    ? ""
    : "http://localhost:3000";
const API_URL = `${API_BASE}/produtos`;
const lista = document.getElementById("lista-itens");
const botaoRecarregar = document.getElementById("recarregar");
const precoFormatador = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL"
});

async function lerResposta(resposta) {
  const texto = await resposta.text();
  if (!texto) return {};

  try {
    return JSON.parse(texto);
  } catch (_erro) {
    return { mensagem: "Resposta invalida do servidor." };
  }
}

async function carregarItens() {
  lista.innerHTML = "<li>Carregando...</li>";

  try {
    const resposta = await fetch(API_URL);
    const itens = await lerResposta(resposta);

    if (!resposta.ok) {
      throw new Error(
        itens.mensagem || `Falha ao carregar itens (HTTP ${resposta.status}).`
      );
    }

    if (!Array.isArray(itens)) {
      throw new Error("Resposta inesperada ao buscar itens.");
    }

    if (!itens.length) {
      lista.innerHTML = "<li>Nenhum item cadastrado ainda.</li>";
      return;
    }

    lista.innerHTML = "";
    itens.forEach((item) => {
      const li = document.createElement("li");
      li.className = "item-card";

      const titulo = document.createElement("h3");
      titulo.textContent = `${item.nome} (${item.categoria})`;

      const descricao = document.createElement("p");
      descricao.textContent = item.descricao || "Sem descricao";

      const preco = document.createElement("p");
      const precoNumero = Number(item.preco || 0);
      preco.textContent = `Preco: ${precoFormatador.format(precoNumero)}`;

      const apagarBtn = document.createElement("button");
      apagarBtn.type = "button";
      apagarBtn.className = "btn-apagar";
      apagarBtn.textContent = "Apagar";
      apagarBtn.addEventListener("click", async () => {
        const confirmou = window.confirm(
          `Deseja apagar o item "${item.nome}" (ID ${item.id})?`
        );
        if (!confirmou) return;

        try {
          const respostaDelete = await fetch(`${API_URL}/${item.id}`, {
            method: "DELETE"
          });
          const resultado = await lerResposta(respostaDelete);

          if (!respostaDelete.ok) {
            throw new Error(
              resultado.mensagem ||
                `Erro ao apagar (HTTP ${respostaDelete.status}).`
            );
          }

          alert(resultado.mensagem || "Item apagado com sucesso.");
          carregarItens();
        } catch (error) {
          alert(`Erro ao apagar: ${error.message}`);
        }
      });

      li.appendChild(titulo);
      li.appendChild(preco);
      li.appendChild(descricao);
      li.appendChild(apagarBtn);
      lista.appendChild(li);
    });
  } catch (error) {
    lista.innerHTML = `<li>Erro: ${error.message}</li>`;
  }
}

botaoRecarregar.addEventListener("click", carregarItens);
carregarItens();
