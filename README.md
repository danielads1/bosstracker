# Boss Query Interface

Painel de monitoramento de bosses do MegaMU. O servidor consulta o log oficial, ignora as mortes da invasão e entrega os dados em cache para a interface.

## Publicar no Render

1. Crie um repositório novo no GitHub e envie esta pasta para ele. Não envie `node_modules`.
2. No [Render](https://dashboard.render.com/), faça login com o GitHub.
3. Clique em **New** → **Blueprint**, escolha o repositório e confirme.
4. O Render lerá o `render.yaml`, instalará as dependências e iniciará com `npm start`.
5. Ao final, copie a URL `https://...onrender.com` para compartilhar.

Cada novo push no repositório faz uma nova publicação automaticamente.
