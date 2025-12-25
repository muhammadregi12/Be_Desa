const mongoose = require('mongoose');

const suratSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    jenis_surat: {
        type: String,
        required: true
    },
    data_surat: {
        type: Object,
        default: null
    },
    status_surat: {
        type: String,
        default: 'pending'
    },
    catatan_admin: {
        type: String,
        default: null
    },
    keperluan: {
        type: String,
        default: null
    },
    no_surat: {
        type: String,
        default: null
    },
    ttd: {
        type: String,
        default: null
    },
    file: {
        type: String,
        default: null
    }
}, { timestamps: true })

module.exports = mongoose.model("Surat", suratSchema)