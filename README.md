# VSGFlix Serverless

Versão do VSGFlix com a chave da API do TMDB **protegida**: o site chama a
função serverless `api/catalogo.js`, que roda na nuvem da Vercel e usa a
chave guardada nas variáveis de ambiente. Quem visita o site nunca vê a chave.

## Como publicar na Vercel (grátis)

1. Crie uma conta em vercel.com entrando com o GitHub.
2. Clique em **Add New → Project** e importe este repositório.
3. Antes de publicar, em **Environment Variables**, adicione:
   - Nome: `TMDB_API_KEY`
   - Valor: a sua chave do TMDB
4. Clique em **Deploy**. Pronto: o site ganha um endereço público
   (algo como `vsgflix-serverless.vercel.app`).

Projeto de estudo do VSGJunior tecnologia. Dados: TMDB.
