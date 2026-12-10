# Forja — Site Oficial (Pronto para Vercel)

Este pacote já está revisado e pronto para publicar na Vercel sem erros de build ou ficheiros em falta.

## Como publicar na Vercel (sem precisar instalar nada no computador)
1. Crie um repositório novo no seu **GitHub** (por exemplo: `forja-site`).
2. Extraia este ficheiro `.zip` e envie todos os ficheiros da pasta para dentro do repositório (`index.html`, `package.json`, `vite.config.js`, `vercel.json` e a pasta `src/`).
3. Entre na **Vercel** (`vercel.com`), clique em **Add New → Project**, importe o repositório `forja-site` e clique em **Deploy**.
4. A Vercel vai detectar o Vite automaticamente (`npm run build` -> pasta `dist`) e colocar o site no ar em menos de 1 minuto.
