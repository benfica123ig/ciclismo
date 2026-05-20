const mongoose = require("mongoose");

const empresasNSchema = new mongoose.Schema({
    titulo: {
        type: String,
        required: true
    },
    data: {
        type: Date,
        required: true
    },
    conteudo: {
        type: String,
        required: true
    }
});

const EmpresasN = mongoose.model("empresasN", empresasNSchema);

module.exports = EmpresasN;