import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient, Usuario } from "../generated/prisma/client";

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
export class UsuarioRepository {
  async create(data: Omit<Usuario, "id">) {
    return prisma.usuario.create({ data });
  }

  async findById(id: number) {
    return prisma.usuario.findUnique({ where: { id } });
  }

  async findByUsuario(usuario: string) {
    return prisma.usuario.findUnique({ where: { usuario } });
  }

  async findAll() {
    return prisma.usuario.findMany();
  }

  async update(id: number, data: Partial<Omit<Usuario, "id">>) {
    return prisma.usuario.update({ where: { id }, data });
  }

  async delete(id: number) {
    return prisma.usuario.delete({ where: { id } });
  }
}
