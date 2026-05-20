const mongoose = require("mongoose");

const workshopsSchema = new mongoose.Schema({
    diretor: {
        type: String,
        required: true
    },
    nome: {
        type: String,
        required: true
    },
    regiao: {
        type: String,
        required: true
    },
    descricao: {
        type: String,
        required: true
    },
    data: {
        type: String,
        required: true
    },
    inscricoes: {
        type: Boolean,
        required: true
    },
    duracao: {
        type: String,
        required: true
    },
    n_contacto: {
        type: Number,
        required: true
    },
    vagas: {
        type: Number,
        required: true
    },
    image: {
        type: String,
        required: true
    }
});

const Workshops = mongoose.model("workshops", workshopsSchema);

module.exports = Workshops;
