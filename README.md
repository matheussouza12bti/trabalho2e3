# Trabalho Marcio - Cadastro de Itens

Projeto fullstack (frontend + backend no mesmo repositorio) para cadastrar produtos, filmes, musicas e outros itens.

## Estrutura

- `frontend/`
  - `lista.html`: pagina para mostrar os itens cadastrados
  - `cadastro.html`: pagina com formulario de cadastro
- `backend/`
  - `src/server.js`: API Express
  - `src/db.js`: conexao com MySQL
  - `database.sql`: script de criacao da tabela no banco `web_03mc`

## Rotas Backend

- `GET /produtos` -> lista os itens
- `POST /produtos` -> cadastra novo item
- `DELETE /produtos/:id` -> apaga item por id

## Tabela no banco `web_03mc`

Execute o arquivo `backend/database.sql` no MySQL.

Nome da tabela criada:

- `produtos_samuk`

## Como rodar

1. Entre em `backend` e instale dependencias:
   - `npm.cmd install`
2. Copie `backend/.env.example` para `backend/.env` e ajuste usuario/senha do banco.
3. Inicie o backend:
   - `npm.cmd run dev`
4. Abra no navegador:
   - `frontend/lista.html`
   - `frontend/cadastro.html`

## Publicar no GitHub (para enviar o link)

No terminal, dentro da pasta do projeto:

```bash
git init
git add .
git commit -m "Projeto fullstack cadastro de itens"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/NOME_REPO.git
git push -u origin main
```

Depois disso, envie o link do repositorio:

- `https://github.com/SEU_USUARIO/NOME_REPO`
