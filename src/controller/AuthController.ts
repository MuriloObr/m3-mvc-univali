import { Request, Response } from "express";
import { Usuario } from "../model/Usuario";

export class AuthController {
  // Metodo pra renderizar a pagina de login
  async renderLogin(
    req: Request,
    res: Response,
    options?: { success?: string; error?: string },
  ) {
    res.render("login", options);
  }

  // Metodo para tentar o login ou registrar caso usuario não exista
  async login(req: Request, res: Response) {
    const { usuario } = req.body;

    // Validacao para caso usuario consiga passar do bloqueio do form (required)
    if (!usuario) {
      return this.renderLogin(req, res, { error: "Usuário é obrigatório." });
    }

    try {
      let user = await Usuario.findByUsuario(usuario);

      if (user) {
        // Se o usuario existir ele redireciona para as tarefas especificas
        res.redirect(`/tarefas?usuario=${user.usuario}`);
      } else {
        // Caso contrario cria um novo
        user = await Usuario.create({ nome: usuario, usuario });
        return this.renderLogin(req, res, {
          success: `Usuário '${user.usuario}' criado com sucesso! Faça o login para continuar.`,
        });
      }
    } catch (error) {
      // No caso de qualquer erro, é renderizado a propria pagina com o `error` preenchido
      console.error("Error during login/registration:", error);
      return this.renderLogin(req, res, {
        error: "Ocorreu um erro. Tente novamente.",
      });
    }
  }
}
