// Modelo Mongoose para Ciclistas.
// Define a estrutura dos documentos na coleção 'ciclistas' do MongoDB.
const mongoose = require("mongoose");

const ciclistaSchema = new mongoose.Schema({
  nome:      { type: String, required: true },               // nome do ciclista
  numero:    { type: String, default: "" },                  // número de dorsal
  idade:     { type: String, required: true },               // idade
  descricao: { type: String, required: true },               // descrição/bio
  ilhanatal: { type: String, required: true },               // ilha de origem
  carro:     { type: String, required: true },               // equipa/bicicleta
  image:     { type: String, default: "uploads/default-image.jpg" }, // foto de perfil
});

const Ciclista = mongoose.model("Ciclista", ciclistaSchema);

module.exports = Ciclista;
