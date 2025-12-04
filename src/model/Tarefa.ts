import { TarefaRepository } from "../repositories/TarefaRepository";
import {
  Tarefa as PrismaTarefa,
  StatusTarefa,
  Usuario as PrismaUsuario,
} from "../generated/prisma/client";

const tarefaRepository = new TarefaRepository();

// Classe de tarefa com seus devidos getters e metodos de interacao com o repository usado
export class Tarefa {
  constructor(public readonly data: PrismaTarefa) {}

  get id(): number {
    return this.data.id;
  }

  get titulo(): string {
    return this.data.titulo;
  }

  get status(): StatusTarefa {
    return this.data.status;
  }

  get usuarioID(): number {
    return this.data.usuarioID;
  }

  // Metodo para criar uma tarefa no banco
  static async create(data: { titulo: string; usuarioID: number }) {
    const newTarefa = await tarefaRepository.create({
      titulo: data.titulo,
      usuarioID: data.usuarioID,
      status: StatusTarefa.CRIADA,
    });
    return new Tarefa(newTarefa);
  }

  // Metodo para buscar uma tarefa no banco atraves do seu id
  // Estatico pois será usado sem uma instancia de Tarefa
  static async findById(id: number, usuarioID: number) {
    const tarefa = await tarefaRepository.findById(id);
    // Valida se existe uma tarefa e se o usuario que esta buscando é seu dono
    if (tarefa && tarefa.usuarioID !== usuarioID) {
      throw new Error("Usuário não tem permissão para acessar esta tarefa.");
    }
    return tarefa ? new Tarefa(tarefa) : null;
  }

  // Metodo para buscar todas as tarefas de um usuario especifico
  // Estatico pois será usado sem uma instancia de Tarefa
  static async findAllByUsuarioId(usuarioID: number) {
    const tarefas = await tarefaRepository.findAllByUsuarioId(usuarioID);
    return tarefas.map((tarefa) => new Tarefa(tarefa));
  }

  // Metodo para atualizar os dados de uma tarefa
  async update(
    data: { titulo?: string; status?: StatusTarefa },
    usuarioID: number,
  ) {
    // Valida se o usuario que busca é o dono da tarefa
    if (this.usuarioID !== usuarioID) {
      throw new Error("Usuário não tem permissão para alterar esta tarefa.");
    }

    // Executa uma validacao de regra de negocio
    if (data.status) {
      this.validarUpdateStatus(data.status);
    }

    const updatedTarefa = await tarefaRepository.update(this.id, {
      ...data,
    });
    this.data.titulo = updatedTarefa.titulo;
    this.data.status = updatedTarefa.status;
  }

  // Metodo interno pra validar uma regra de negocio:
  // A tarefa só pode alterar linearmente o status, exemplo CRIADA -> CONCLUIDA Nop, ANDAMENTO -> CONCLUIDA Sim
  private validarUpdateStatus(newStatus: StatusTarefa) {
    const currentStatus = this.status;
    const updatesPermitidos: Record<StatusTarefa, StatusTarefa[]> = {
      [StatusTarefa.CRIADA]: [StatusTarefa.ANDAMENTO],
      [StatusTarefa.ANDAMENTO]: [StatusTarefa.CONCLUIDA],
      [StatusTarefa.CONCLUIDA]: [],
    };

    if (!updatesPermitidos[currentStatus].includes(newStatus)) {
      throw new Error(
        `Não é possível alterar o status de ${currentStatus} para ${newStatus}`,
      );
    }
  }

  // Metodo pra deletar uma tarefa
  async delete(usuarioID: number) {
    // Valida se o usuario que busca é o dono da tarefa
    if (this.usuarioID !== usuarioID) {
      throw new Error("Usuário não tem permissão para deletar esta tarefa.");
    }
    return tarefaRepository.delete(this.id);
  }
}
