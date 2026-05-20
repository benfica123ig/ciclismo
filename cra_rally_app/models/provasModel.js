// Modelo Mongoose para Provas de Ciclismo.
// Define a estrutura dos documentos na coleção 'ciclismos' do MongoDB.
const mongoose = require("mongoose");

const ciclismoSchema = new mongoose.Schema({
  titulo:    { type: String, required: true },                       // título da prova
  data:      { type: Date, required: true },                         // data completa
  mesAno:    { type: String, required: true },                       // ex: "05/2026" (para filtros)
  clube:     { type: String, required: true },                       // clube organizador
  descricao: { type: String, required: true },                       // descrição da prova
  ilha:      { type: String, required: true },                       // ilha onde decorre
  image:     { type: String, default: "uploads/default-image.jpg" }, // imagem
});

const Ciclismo = mongoose.model("Ciclismo", ciclismoSchema);
module.exports = Ciclismo;