import { Request, Response } from "express";
import { Tarefa } from "../model/Tarefa";
import { StatusTarefa } from "../generated/prisma/client";
import { Usuario } from "../model/Usuario";

export class TarefaController {
  // Metodo para renderizar a pagina de tarefas
  async renderTarefas(req: Request, res: Response) {
    const { usuario } = req.query;
    // Redirect caso os parametros da url não tenha o usuario
    if (!usuario) {
      return res.redirect("/login");
    }

    try {
      const user = await Usuario.findByUsuario(usuario as string);
      // Outro redirect caso o parametro da url exista porem o usuario não
      if (!user) {
        return res.redirect("/login?error=Usuário não encontrado");
      }

      const tarefas = await Tarefa.findAllByUsuarioId(user.id);
      res.render("index", { tarefas, user });
    } catch (error) {
      console.error("Error rendering tasks:", error);
      return res.render("error-warning", {
        error: true,
        status: 500,
        msg: error.message,
      });
    }
  }

  // Metodo para criar uma tarefa nova
  async createTarefa(req: Request, res: Response) {
    const { titulo, usuario } = req.body;

    // Valida a existencia de valores para que a regra de negocio possa iniciar
    if (!titulo) {
      return res.render("error-warning", {
        error: false,
        status: 400,
        msg: "Titulo não informado!",
      });
    }
    if (!usuario) {
      return res.render("error-warning", {
        error: false,
        status: 400,
        msg: "Usuário não informado!",
      });
    }

    // Inicia a execucao das regras de negocio
    try {
      const user = await Usuario.findByUsuario(usuario as string);
      if (!user) {
        return res.render("error-warning", {
          error: false,
          status: 404,
          msg: "Usuário não encontrado!",
        });
      }

      await Tarefa.create({ titulo, usuarioID: user.id });
      res.redirect(`/tarefas?usuario=${usuario}`);
    } catch (error) {
      console.error("Error creating task:", error);
      return res.render("error-warning", {
        error: true,
        status: 500,
        msg: error.message,
      });
    }
  }

  // Metodo para atualizar os dados da tarefa
  async updateTarefa(req: Request, res: Response) {
    const { id } = req.params;
    const { titulo, status, usuario } = req.body;

    // Valida a existencia de valores para que a regra de negocio possa iniciar
    if (!usuario) {
      return res.render("error-warning", {
        error: false,
        status: 400,
        msg: "Usuário não informado!",
      });
    }

    // Inicia a execucao das regras de negocio
    // No caso de qualquer valor buscado ser null | undefined ele renderiza a tela de erro-warning
    try {
      const user = await Usuario.findByUsuario(usuario as string);
      if (!user) {
        return res.render("error-warning", {
          error: false,
          status: 400,
          msg: "Usuário não encontrado!",
        });
      }

      const tarefa = await Tarefa.findById(Number(id), user.id);
      if (!tarefa) {
        return res.render("error-warning", {
          error: false,
          status: 404,
          msg: "Tarefa não encontrada ou não pertence ao usuário!",
        });
      }

      const updateData: { titulo?: string; status?: StatusTarefa } = {};
      if (titulo) updateData.titulo = titulo;
      if (status) updateData.status = status as StatusTarefa;

      await tarefa.update(updateData, user.id);
      res.redirect(`/tarefas?usuario=${usuario}`);
    } catch (error) {
      console.error("Error updating task:", error);
      return res.render("error-warning", {
        error: true,
        status: 500,
        msg: error.message,
      });
    }
  }

  async deleteTarefa(req: Request, res: Response) {
    const { id } = req.params;
    const { usuario } = req.body;

    if (!usuario) {
      return res.render("error-warning", {
        error: false,
        status: 400,
        msg: "Usuário não informado!",
      });
    }

    try {
      const user = await Usuario.findByUsuario(usuario as string);
      if (!user) {
        return res.render("error-warning", {
          error: false,
          status: 400,
          msg: "Usuário não encontrado!",
        });
      }

      const tarefa = await Tarefa.findById(Number(id), user.id);
      if (!tarefa) {
        return res.render("error-warning", {
          error: false,
          status: 404,
          msg: "Tarefa não encontrada ou não pertence ao usuário!",
        });
      }
      await tarefa.delete(user.id);
      res.redirect(`/tarefas?usuario=${usuario}`);
    } catch (error) {
      console.error("Error deleting task:", error);
      return res.render("error-warning", {
        error: true,
        status: 500,
        msg: error.message,
      });
    }
  }
}
