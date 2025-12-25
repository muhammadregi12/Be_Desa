const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


exports.register = async (req, res) => {
    try {
        const { name, email, password } = req.body

        // validasi
        if( !name || !email || !password){
            return res.status(401).json({message: "field wajib diisi"})
        }

        // cek apakah user sudah ada lewat email
        const cekUser = await User.findOne({email})
        if (cekUser) return res.status(400).json({ message: "Email Sudah Terdaftar" })
        
        // hash password
        const hashed = await bcrypt.hash(password, 10)


        // create user
        const simpanUser = await User.create({ 
            name, 
            email, 
            password: hashed, 
            role: "warga"
        })
        
        // buat token
        const token = jwt.sign({ id: simpanUser._id }, process.env.JWT_SECRET, {expiresIn: "1h"})

        // simpan token
        simpanUser.token = token;
        await simpanUser.save()

        res.status(201).json({ message: "Register Berhasil", user: simpanUser, token: token })

    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body

        if( !email || !password ){
            return res.status(401).json({message: "field Wajib Diisi"})
        }

        // cek email
        const user = await User.findOne({email})
        if(!user) return res.status(400).json({message: "Email tidak terdaftar"})

        // cek password
        const valid = await bcrypt.compare(password, user.password)
        if(!valid) return res.status(400).json({message: "Password Salah"})

        // buat token
        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {expiresIn: "1h"})

        // sinmpan token
        user.token = token
        await user.save()

        res.status(200).json({message: "Login Berhasil", user: user, token: token,})


    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

exports.logout = async(req, res) => {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User tidak ditemukan" });

    user.token = null; // hapus token di database
    await user.save();

    res.status(200).json({message: "Berhasil Logout"})
}

exports.getUserById = async(req, res) => {
    try {
        const userId = req.params.id

        const user = await User.findById(userId).select("-password")

        if(!user){
            return res.status(404).json({ message: "User not found" })
        }

        res.status(200).json({
            message: "success",
            data: user
        })

    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

exports.updateProfil = async(req, res) => {
    try {
        const {
            name, nik, jns_kelamin, tmpt_lahir, tgl_lahir, agama, alamat, telepon, status_warga, pendidikan, kewarganegaraan, pekerjaan
        } = req.body

        if(!name || !nik || !jns_kelamin || !tmpt_lahir || !tgl_lahir || !agama || !alamat || !telepon || !status_warga){
            return res.status(402).json({
                message: "field is required"
            })
        }

        if(String(nik).length !== 16){
            return res.status(402).json({
                message: "nik field is not 16 digit"
            })
        }

        const users = await User.findById(req.params.id)
        if(!users){
            return res.status(404).json({
                message: "users not found"
            })
        }

        const UpdatedProfil = {
            name: name || users.name,
            nik: nik || users.nik,
            jns_kelamin: jns_kelamin || users.jns_kelamin,
            tmpt_lahir: tmpt_lahir || users.tmpt_lahir,
            tgl_lahir: tgl_lahir || users.tgl_lahir,
            agama: agama || users.agama,
            alamat: alamat || users.alamat,
            telepon: telepon || users.telepon,
            status_warga: status_warga || users.status_warga,
            pendidikan: pendidikan || users.pendidikan,
            kewarganegaraan: kewarganegaraan || users.kewarganegaraan,
            pekerjaan: pekerjaan || users.kewarganegaraan
        }

        const updatedData = await User.findByIdAndUpdate(req.params.id, UpdatedProfil, {new: true}).select("-password")
        res.status(200).json({
            message: "success",
            data: updatedData
        })


    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.getUser = async(req, res) => {
    try {
        // Ambil user ID dari token yang sudah diverifikasi
        const userId = req.user.id;
        
        const user = await User.findById(userId)
            .select("name nik tmpt_lahir tgl_lahir jns_kelamin agama alamat pekerjaan pendidikan kewarganegaraan createdAt");

        if (!user) {
            return res.status(404).json({ message: 'User tidak ditemukan' });
        }

         res.json({
            success: true,
            data: user
            });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}



