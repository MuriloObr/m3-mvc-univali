import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, Tarefa } from "../generated/prisma/client";

//Setup do banco de dados com sqlite
//Nesse caso para usar outro banco (MySQL, Postgres, etc...)
//seria somente necessario utlizar outro adpter
const adapter = new PrismaBetterSqlite3({ url: "file:./data.db" });

const prisma = new PrismaClient({ adapter });

// Classe de repository de metodos CRUD no banco
// Cria uma interface comum entre o banco e as classes de model
// Apesar de ser um app simples, em aplicativos maiores onde vários
// locais sao usados metodos de CRUD, isso se torna util por evitar
// que todo o resto tenha que ser refatorado com um novo banco de dados
export class TarefaRepository {
  async create(data: Omit<Tarefa, "id">) {
    return prisma.tarefa.create({ data });
  }

  async findById(id: number) {
    return prisma.tarefa.findUnique({ where: { id } });
  }

  async findAllByUsuarioId(usuarioID: number) {
    return prisma.tarefa.findMany({ where: { usuarioID } });
  }

  async update(id: number, data: Partial<Omit<Tarefa, "id" | "usuarioID">>) {
    return prisma.tarefa.update({ where: { id }, data });
  }

  async delete(id: number) {
    return prisma.tarefa.delete({ where: { id } });
  }
}
