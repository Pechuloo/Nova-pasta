var express = require("express");
var path = require("path");
var db = require("./db");

var app = express();
var porta = 80;

// lista de usuarios cadastrados (fica na memoria)
var usuarios = [];

// usa o EJS para as paginas dinamicas (pasta views)
app.set("view engine", "ejs");

// permite ler os dados enviados pelos formularios (req.body)
app.use(express.urlencoded({ extended: true }));

// deixa a pasta public acessivel (css, html, imagens)
app.use(express.static(path.join(__dirname, "public"), { index: false }));

// pagina inicial -> projetos
app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "projects.html"));
});

// GET /cadastra -> mostra a pagina de cadastro
app.get("/cadastra", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "Cadastro.html"));
});

// GET /login -> mostra a pagina de login
app.get("/login", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "Login.html"));
});

// POST /cadastra -> recebe o formulario de cadastro
app.post("/cadastra", function (req, res) {
  var nome = req.body.nome;
  var email = req.body.email;
  var senha = req.body.senha;

  // verifica se o email ja existe
  var existe = false;
  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email == email) {
      existe = true;
    }
  }

  if (existe) {
    res.render("resposta", {
      titulo: "Cadastro",
      sucesso: false,
      mensagem: "Esse email ja esta cadastrado.",
      voltar: "/cadastra"
    });
  } else {
    usuarios.push({ nome: nome, email: email, senha: senha });
    res.render("resposta", {
      titulo: "Cadastro",
      sucesso: true,
      mensagem: "Usuario " + nome + " cadastrado com sucesso!",
      voltar: "/login"
    });
  }
});

// POST /login -> recebe o formulario de login
app.post("/login", function (req, res) {
  var email = req.body.email;
  var senha = req.body.senha;

  var achou = false;
  var nome = "";
  for (var i = 0; i < usuarios.length; i++) {
    if (usuarios[i].email == email && usuarios[i].senha == senha) {
      achou = true;
      nome = usuarios[i].nome;
    }
  }

  if (achou) {
    res.render("resposta", {
      titulo: "Login",
      sucesso: true,
      mensagem: "Login realizado! Bem-vindo, " + nome + ".",
      voltar: "/"
    });
  } else {
    res.render("resposta", {
      titulo: "Login",
      sucesso: false,
      mensagem: "Email ou senha incorretos.",
      voltar: "/login"
    });
  }
});

// GET /blog -> busca os posts no banco e mostra na pagina blog.ejs
app.get("/blog", async function (req, res) {
  try {
    var posts = await db.buscarPosts();
    res.render("blog", { posts: posts, erro: "" });
  } catch (e) {
    res.render("blog", { posts: [], erro: "Nao foi possivel conectar ao banco de dados." });
  }
});

// GET /cadastrar_post -> mostra o formulario de novo post
app.get("/cadastrar_post", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "cadastrar_post.html"));
});

// POST /cadastrar_post -> salva o post no banco e volta para o blog
app.post("/cadastrar_post", async function (req, res) {
  var post = {
    titulo: req.body.titulo,
    resumo: req.body.resumo,
    conteudo: req.body.conteudo
  };
  try {
    await db.cadastrarPost(post);
    res.redirect("/blog");
  } catch (e) {
    res.render("blog", { posts: [], erro: "Nao foi possivel salvar o post no banco de dados." });
  }
});

// ================= PARTE 10: CARROS =================

// mensagem de erro de banco (usada nas rotas abaixo)
function erroBanco(res, voltar) {
  res.render("resposta", {
    titulo: "Erro",
    sucesso: false,
    mensagem: "Nao foi possivel acessar o banco de dados.",
    voltar: voltar
  });
}

// GET /usuario_cadastro -> pagina de cadastro de usuario
app.get("/usuario_cadastro", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "usuario_cadastro.html"));
});

// POST /usuario_cadastro -> cria o usuario no banco
app.post("/usuario_cadastro", async function (req, res) {
  try {
    var existente = await db.buscarUsuario(req.body.login);
    if (existente) {
      res.render("resposta", {
        titulo: "Cadastro",
        sucesso: false,
        mensagem: "Esse login ja existe.",
        voltar: "/usuario_cadastro"
      });
    } else {
      await db.cadastrarUsuario({
        nome: req.body.nome,
        login: req.body.login,
        senha: req.body.senha
      });
      res.render("resposta", {
        titulo: "Cadastro",
        sucesso: true,
        mensagem: "Usuario cadastrado com sucesso!",
        voltar: "/usuario_login"
      });
    }
  } catch (e) {
    erroBanco(res, "/usuario_cadastro");
  }
});

// GET /usuario_login -> pagina de login
app.get("/usuario_login", function (req, res) {
  res.sendFile(path.join(__dirname, "public", "usuario_login.html"));
});

// POST /usuario_login -> confere login e senha no banco
app.post("/usuario_login", async function (req, res) {
  try {
    var usuario = await db.buscarUsuario(req.body.login);
    if (usuario && usuario.senha == req.body.senha) {
      res.redirect("/carros");
    } else {
      res.render("resposta", {
        titulo: "Login",
        sucesso: false,
        mensagem: "Login ou senha incorretos.",
        voltar: "/usuario_login"
      });
    }
  } catch (e) {
    erroBanco(res, "/usuario_login");
  }
});

// GET /carros -> lista os carros disponiveis (dinamica)
app.get("/carros", async function (req, res) {
  try {
    var carros = await db.buscarCarros();
    res.render("carros", { carros: carros });
  } catch (e) {
    erroBanco(res, "/");
  }
});

// GET /gerencia -> pagina de gerencia dos carros (dinamica)
app.get("/gerencia", async function (req, res) {
  try {
    var carros = await db.buscarCarros();
    res.render("gerencia", { carros: carros });
  } catch (e) {
    erroBanco(res, "/carros");
  }
});

// POST /carro_cadastrar -> cadastra um novo carro
app.post("/carro_cadastrar", async function (req, res) {
  try {
    await db.cadastrarCarro({
      marca: req.body.marca,
      modelo: req.body.modelo,
      ano: Number(req.body.ano),
      qtde_disponivel: Number(req.body.qtde_disponivel)
    });
    res.redirect("/gerencia");
  } catch (e) {
    erroBanco(res, "/gerencia");
  }
});

// POST /carro_atualizar -> atualiza os dados de um carro
app.post("/carro_atualizar", async function (req, res) {
  try {
    await db.atualizarCarro(req.body.id, {
      marca: req.body.marca,
      modelo: req.body.modelo,
      ano: Number(req.body.ano),
      qtde_disponivel: Number(req.body.qtde_disponivel)
    });
    res.redirect("/gerencia");
  } catch (e) {
    erroBanco(res, "/gerencia");
  }
});

// POST /carro_vender -> diminui 1 da quantidade
app.post("/carro_vender", async function (req, res) {
  try {
    await db.venderCarro(req.body.id);
    res.redirect("/gerencia");
  } catch (e) {
    erroBanco(res, "/gerencia");
  }
});

// POST /carro_remover -> remove o carro
app.post("/carro_remover", async function (req, res) {
  try {
    await db.removerCarro(req.body.id);
    res.redirect("/gerencia");
  } catch (e) {
    erroBanco(res, "/gerencia");
  }
});

app.listen(porta, function () {
  console.log("Servidor rodando em http://localhost:" + porta);
});
