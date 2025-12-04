## Etapas para rodar o projeto

#### Com o Docker (Recomendado!!!)

- Ter o docker instalado
- Estar na pasta raiz do projeto e rodar `docker build -t m3_mvc_041225 . && docker run -p 3000:3000 m3_mvc_041225`

#### Sem o Docker (Não recomendado)

- Ter o Node 22 instalado
- Criar um arquivo `.env` com `DATABASE_URL=file:./data.db`
- Utilizar seu gerenciador de pacotes do node para instalar o package.json (foi utilizado o pnpm)
- Fazer a migracao do banco com `pnpx prisma migrate dev --name init`
- Gerar os arquivos do primsa com `pnpx prisma generate`
- Rodar o comando `pnpm run start`
