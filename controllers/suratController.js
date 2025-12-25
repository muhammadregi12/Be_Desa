const Surat = require("../models/Surat")

exports.getSurat = async (req, res) => {
    try {
        const surat = await Surat.find()
            .populate({
                path: 'user_id',
                select: 'name nik alamat tmpt_lahir tgl_lahir jns_kelamin agama createdAt'
            })
            .sort({ createdAt: -1 }); // Urutkan dari yang terbaru

        res.status(200).json({
            message: 'success',
            data: surat
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.getSuratById = async (req, res) => {
    try {
        const { id } = req.params

        const surat = await Surat.findById(id).populate('user_id')

        if(!surat){
            return res.status(402).json({
                message: 'surat not found'
            })
        }

        res.status(200).json({
            message: 'success',
            data: surat
        })

    } catch (error) {
        return res.status(200).json({
            message: error.message
        })
    }
}

exports.reqSurat = async (req, res) => {
    try {
        const user_id = req.user.id;

        const {
            jenis_surat, 
            data_surat, 
            keperluan,
            data_tambahan
        } = req.body;

        // Validasi field wajib
        if (!jenis_surat || !keperluan) {
            return res.status(400).json({
                success: false,
                message: "Jenis surat, keperluan, dan data surat wajib diisi"
            });
        }

        // Validasi data_surat minimal
        const requiredPersonalFields = ['nama', 'nik', 'tempat_lahir', 'tanggal_lahir', 'jenis_kelamin', 'agama', 'alamat'];
        for (const field of requiredPersonalFields) {
            if (!data_surat[field]) {
                return res.status(400).json({
                    success: false,
                    message: `Field ${field} dalam data_surat wajib diisi`
                });
            }
        }

        // Validasi NIK (16 digit angka)
        if (data_surat.nik) {
            const nikRegex = /^\d{16}$/;
            if (!nikRegex.test(data_surat.nik)) {
                return res.status(400).json({
                    success: false,
                    message: "NIK harus berupa 16 digit angka"
                });
            }
        }

        // Gabungkan data_surat dengan data_tambahan jika ada
        let completeDataSurat = { ...data_surat };
        
        if (data_tambahan) {
            // Pastikan data tambahan valid untuk jenis surat tertentu
            const suratPerluDataTambahan = ['Surat Keterangan Tidak Mampu', 'Surat Keterangan Penghasilan Orang Tua'];
            
            if (suratPerluDataTambahan.includes(jenis_surat)) {
                // Validasi data tambahan minimal untuk SKTM dan Penghasilan Orang Tua
                const requiredAdditionalFields = [
                    'namaAyah', 'nikAyah', 'tempatLahirAyah', 
                    'tanggalLahirAyah', 'jenisKelaminAyah', 'agamaAyah',
                    'pekerjaanAyah', 'kewarganegaraanAyah', 'alamatAyah', 'noKK'
                ];
                
                for (const field of requiredAdditionalFields) {
                    if (!data_tambahan[field] || data_tambahan[field].toString().trim() === '') {
                        return res.status(400).json({
                            success: false,
                            message: `Data ayah tidak lengkap. Field ${field} wajib diisi untuk surat ${jenis_surat}`
                        });
                    }
                }

                // Validasi NIK ayah
                if (data_tambahan.nikAyah) {
                    if (!/^\d{16}$/.test(data_tambahan.nikAyah)) {
                        return res.status(400).json({
                            success: false,
                            message: "NIK ayah harus berupa 16 digit angka"
                        });
                    }
                }
            }
            
            // Gabungkan data tambahan ke dalam completeDataSurat
            // Prepend dengan 'ayah_' untuk membedakan dengan data pribadi
            const dataAyah = {};
            Object.keys(data_tambahan).forEach(key => {
                dataAyah[`ayah_${key}`] = data_tambahan[key];
            });
            
            completeDataSurat = { ...data_surat, ...dataAyah };
        }

        // Buat surat baru dengan data yang sudah lengkap
        const surat = await Surat.create({
            user_id,
            jenis_surat,
            data_surat: completeDataSurat,
            keperluan,
            status_surat: 'pending'
        });

        // Berikan response sukses dengan data yang disimpan
        res.status(201).json({
            success: true,
            message: "Pengajuan surat berhasil dikirim",
            data: {
                id: surat._id,
                jenis_surat: surat.jenis_surat,
                status_surat: surat.status_surat,
                data_surat: surat.data_surat,
                keperluan: surat.keperluan,
                created_at: surat.createdAt
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Terjadi kesalahan server",
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}

exports.accSurat = async (req, res) => {
    try {
        // ambil id surat
        const { id } = req.params

        // ambil body yang dikirim
        const { 
            no_surat, 
            ttd,
            catatan_admin
        } = req.body

        // validasi no surat dan ttd
        if(!no_surat || !ttd){
            return res.status(401).json({
                message: 'filed is required'
            })
        }

        // simpan id surat di variabel
        const surat = await Surat.findById(id)

        // validasi jika tidak ada id surat
        if(!surat){
            return res.status(404).json({
                message: "Surat not found"
            })
        }

        // validasi jika proses surat sudah tdk pending
        if(surat.status_surat !== 'pending'){
            return res.status(400).json({
                message: 'surat not pending'
            })
        }

        // update surat
        surat.no_surat = no_surat
        surat.ttd = ttd
        surat.catatan_admin = catatan_admin
        surat.status_surat = 'selesai'

        await surat.save()

        return res.status(200).json({
            message: 'success',
            data: surat
        })


    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }

}

exports.tolakSurat = async (req, res) => {
    try {
        const { id } = req.params
        const { catatan_admin } = req.body

        if(!catatan_admin){
            return res.status(401).json({
                message: 'field is required'
            })
        }

        const surat = await Surat.findById(id)

        if(!surat){
            return res.status(402).json({
                message: 'id surat not found'
            })
        }

        if(surat.status_surat !== 'pending'){
            return res.status(402).json({
                message: 'surat sudah di proses sebelumnya'
            })
        }

        surat.status_surat = 'ditolak'
        surat.catatan_admin = catatan_admin

        await surat.save()

        return res.status(200).json({
            message: 'success',
            data: surat
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}