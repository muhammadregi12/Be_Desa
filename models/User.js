const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    name: { 
        type: String, required: true
    },
    email: { 
        type: String, required: true, unique: true 
    },
    
    password: {
        type: String, required: true
    },
    role: {
        type: String, default: null
    },
    nik: {
        type: Number, required: null
    },
    jns_kelamin: {
        type: String, default: null
    },
    tmpt_lahir: {
        type: String, default: null
    },
    tgl_lahir: {
        type: Date, default: null
    },
    agama: {
        type: String, default: null
    },
    alamat: {
        type: String, default: null
    },
    telepon: {
        type: String, default: null
    },
    status_warga: {
        type: String, default: null
    },
    pekerjaan: {
        type: String, default: null
    },
    kewarganegaraan : {
        type: String, default: null
    },
    pendidikan : {
        type: String, default: null
    },
    token: {
        type: String, default: null
    }
}, {timestamps: true});

module.exports = mongoose.model('User', userSchema)