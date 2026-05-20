// Modelo Mongoose para Tickets de Suporte.
// Define a estrutura dos documentos na coleção 'tickets' do MongoDB.
const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema(
  {
    nome:       { type: String, required: true },          // nome de quem abriu o ticket
    mensagem:   { type: String, required: true },          // descrição do problema
    dataCriacao:{ type: Date, default: Date.now },         // data de criação
    status:     { type: String, default: "pendente" },     // estado: "pendente" ou "resolvido"
    resposta: {
      texto:         { type: String, default: "" },        // resposta do admin
      respondidoPor: { type: String, default: "" },        // nome do admin que respondeu
      dataResposta:  { type: Date },                       // data da resposta
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Ticket", ticketSchema);
