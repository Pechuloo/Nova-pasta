var mongodb = require("mongodb");
var MongoClient = mongodb.MongoClient;
var ObjectId = mongodb.ObjectId;

// endereco do MongoDB (precisa estar rodando no seu computador)
var url = "mongodb://127.0.0.1:27017";
var client = new MongoClient(url);

// ---------- parte 9: blog ----------
var banco = client.db("blog");
var colecao = banco.collection("posts");

// cadastra um novo post no banco
async function cadastrarPost(post) {
  await colecao.insertOne(post);
}

// busca todos os posts do banco
async function buscarPosts() {
  var lista = await colecao.find().toArray();
  return lista;
}

// ---------- parte 10: carros ----------
var bancoCarros = client.db("loja");
var colecaoUsuarios = bancoCarros.collection("usuarios"); // nome, login, senha
var colecaoCarros = bancoCarros.collection("carros");     // marca, modelo, ano, qtde_disponivel

// CREATE: cadastra um novo usuario
async function cadastrarUsuario(usuario) {
  await colecaoUsuarios.insertOne(usuario);
}

// READ: busca um usuario pelo login
async function buscarUsuario(login) {
  var usuario = await colecaoUsuarios.findOne({ login: login });
  return usuario;
}

// CREATE: cadastra um novo carro
async function cadastrarCarro(carro) {
  await colecaoCarros.insertOne(carro);
}

// READ: busca todos os carros
async function buscarCarros() {
  var lista = await colecaoCarros.find().toArray();
  return lista;
}

// UPDATE: atualiza os dados de um carro
async function atualizarCarro(id, dados) {
  await colecaoCarros.updateOne({ _id: new ObjectId(id) }, { $set: dados });
}

// UPDATE: vender = diminui 1 da quantidade (so se for maior que zero)
async function venderCarro(id) {
  await colecaoCarros.updateOne(
    { _id: new ObjectId(id), qtde_disponivel: { $gt: 0 } },
    { $inc: { qtde_disponivel: -1 } }
  );
}

// DELETE: remove um carro
async function removerCarro(id) {
  await colecaoCarros.deleteOne({ _id: new ObjectId(id) });
}

module.exports = {
  cadastrarPost: cadastrarPost,
  buscarPosts: buscarPosts,
  cadastrarUsuario: cadastrarUsuario,
  buscarUsuario: buscarUsuario,
  cadastrarCarro: cadastrarCarro,
  buscarCarros: buscarCarros,
  atualizarCarro: atualizarCarro,
  venderCarro: venderCarro,
  removerCarro: removerCarro
};
