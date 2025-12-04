import { UsuarioRepository } from "../repositories/UsuarioRepository";
import { TarefaRepository } from "../repositories/TarefaRepository";
import {
  Usuario as PrismaUsuario,
  Tarefa as PrismaTarefa,
} from "../generated/prisma/client";
import { Tarefa } from "./Tarefa";

const usuarioRepository = new UsuarioRepository();
const tarefaRepository = new TarefaRepository();

// Classe de usuario com seus devidos getters e metodos de interacao com o repository usado
export class Usuario {
  constructor(private readonly data: PrismaUsuario) {}

  get id(): number {
    return this.data.id;
  }

  get nome(): string {
    return this.data.nome;
  }

  get usuario(): string {
    return this.data.usuario;
  }

  // Metodo para pegar as tarefas desse mesmo usuario
  async getTarefas() {
    const tarefas = await tarefaRepository.findAllByUsuarioId(this.id);
    return tarefas.map((tarefa) => new Tarefa(tarefa));
  }

  // Metodo para criar um novo usuario
  // Estatico pois será usado sem uma instancia
  static async create(data: Omit<PrismaUsuario, "id">) {
    const newUser = await usuarioRepository.create(data);
    return new Usuario(newUser);
  }

  // Metodo para buscar um usuario pelo id
  // Estatico pois será usado sem uma instancia
  static async findById(id: number) {
    const user = await usuarioRepository.findById(id);
    return user ? new Usuario(user) : null;
  }

  // Metodo para buscar um usuario por nome de usuario
  // Estatico pois será usado sem uma instancia
  static async findByUsuario(usuario: string) {
    const user = await usuarioRepository.findByUsuario(usuario);
    return user ? new Usuario(user) : null;
  }

  // Metodo para buscar todos os usuarios
  // Estatico pois será usado sem uma instancia
  static async findAll() {
    const users = await usuarioRepository.findAll();
    return users.map((user) => new Usuario(user));
  }

  // Metodo para atualizar os dados deste mesmo usuario
  async update(data: Partial<Omit<PrismaUsuario, "id">>) {
    const updatedUser = await usuarioRepository.update(this.id, data);
    this.data.nome = updatedUser.nome;
    this.data.usuario = updatedUser.usuario;
  }

  // Metodo para deletar este mesmo usuario
  async delete() {
    const tasks = await this.getTarefas();
    for (const task of tasks) {
      await task.delete(this.id);
    }
    return usuarioRepository.delete(this.id);
  }
}
