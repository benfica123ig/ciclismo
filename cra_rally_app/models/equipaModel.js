// Modelo Mongoose para Equipas de Ciclismo.
// Define a estrutura dos documentos na coleção 'equipas' do MongoDB.
const mongoose = require("mongoose");

const EquipaSchema = new mongoose.Schema({
  nome:      { type: String, required: true, unique: true }, // nome único da equipa
  descricao: { type: String, required: true },               // descrição da equipa
  piloto:    { type: String, required: true },               // ciclista principal
  copiloto:  { type: String, required: true },               // ciclista secundário
  carro:     { type: String, default: "" },                  // bicicleta/equipamento
  elementos: { type: String, required: true },               // outros membros
  image:     { type: String, default: "uploads/default-image.jpg" }, // logótipo/foto
}, {
  timestamps: true // adiciona createdAt e updatedAt automaticamente
});

module.exports = mongoose.model("Equipa", EquipaSchema);