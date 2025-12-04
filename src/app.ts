import express from "express";
import handlebars from "hbs";
import { AuthController } from "./controller/AuthController";
import { TarefaController } from "./controller/TarefaController";
import "dotenv/config";

const app = express();

// Seta os paths das views
app.set("view engine", "hbs");
app.set("views", __dirname + "/view/");

// Adiciona no hbs (arquivo de template) uma funcao customizada, nesse caso o `eq` para comparar dois valores
handlebars.registerHelper("eq", function (a, b) {
  return a === b;
});

// Adiciona um middleware no express para que os formularios
// retornem os dados já parseados em objetos js
app.use(express.urlencoded({ extended: true }));

// Instancia os controllers
const authController = new AuthController();
const tarefaController = new TarefaController();

// Rotas do aplicativo com seus devidos controllers
app.get("/", (req, res) => {
  res.redirect("/login");
});

app.get("/login", (req, res) => authController.renderLogin(req, res));
app.post("/login", (req, res) => authController.login(req, res));

app.get("/tarefas", tarefaController.renderTarefas);
app.post("/tarefas", tarefaController.createTarefa);
app.post("/tarefas/:id/update", tarefaController.updateTarefa);
app.post("/tarefas/:id/delete", tarefaController.deleteTarefa);

app.listen(3000, () => {
  console.log("Server is running on port 3000");
});
