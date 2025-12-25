const Surat = require("../models/Surat")

const fs = require('fs');
const path = require('path');
var pdf = require('html-pdf');

exports.laporanHarian = async (req, res) => {
    try {
        const { tanggal } = req.body

    if(!tanggal){
        return res.status(404).json({
            message: 'tanggal is required'
        })
    }

    const start = new Date(tanggal + "T00:00:00")
    const end = new Date(tanggal + "T23:59:59")

    const data = await Surat.find({
        createdAt: { $gte: start, $lte: end }
    }).populate('user_id')

    return res.status(200).json({
        message: 'success',
        data: data
    })
    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.laporanMingguan = async (req, res) => {
    try {
        const { mulai, sampai } = req.body

        if(!mulai || !sampai){
            return res.status(402).json({
                message: 'field is required'
            })
        }

        const start = new Date(mulai + "T00:00:00")
        const end = new Date(sampai + "T23:59:59")

        const data = await Surat.find({
            createdAt: { $gte: start, $lte: end }
        }).populate('user_id')

        res.status(200).json({
            message: 'success',
            data: data
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.laporanBulanan = async (req, res) => {
    try {
        const { bulan, tahun } = req.body

        if(!bulan || !tahun){
            return res.status(401).json({
                message: 'field is required'
            })
        } 

        const monthIndex = parseInt(bulan) - 1;
        const yearNum = parseInt(tahun)

        const start = new Date(yearNum, monthIndex, 1, 0, 0, 0)
        const end = new Date(yearNum, monthIndex + 1, 0, 23, 59, 59)

        const data = await Surat.find({
            createdAt: {$gte: start, $lte: end}
        }).populate('user_id')

        res.status(200).json({
            message: 'success',
            data: data
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.laporanTahunan = async (req, res) => {
    try {
        const { tahun } = req.body

        if(!tahun){
            return res.status(402).json({
                message: 'tahun is required'
            })
        }

        const start = new Date(tahun, 0, 1)
        const end = new Date(tahun, 11, 31, 23, 59, 59)

        const data = await Surat.find({
            createdAt: { $gte: start, $lte: end }
        }).populate('user_id')

        res.status(200).json({
            message: 'success',
            data: data
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.generatePDF = async (req, res) => {
    try {
        const { id } = req.params;

        // 🔹 Ambil data dari database
        const surat = await Surat.findById(id).populate('user_id');
        const ayah = surat.data_surat || {};

        if (!surat) {
            return res.status(404).json({ message: 'Data surat tidak ditemukan' });
        }
        

        const jenisSurat = surat.jenis_surat.toLowerCase();

        let templateFile = null;

        if (jenisSurat.includes('domisili')) {
            templateFile = 'domisili.html';
        } else if (jenisSurat.includes('tidak mampu')) {
            templateFile = 'sktm.html';
        } else if (jenisSurat.includes('usaha')) {
            templateFile = 'usaha.html';
        } else if (jenisSurat.includes('penghasilan')) {
            templateFile = 'penghasilan.html';
        }

        if (!templateFile) {
            return res.status(400).json({
                message: 'Jenis surat tidak didukung'
            });
        }

        // 🔹 Baca file template HTML
        const templatePath = path.join(__dirname, '../templates', templateFile);
        let htmlTemplate = await fs.readFileSync(templatePath, 'utf8');

        const logoPath = path.join(__dirname, '../public/logo/logo.png');
        const logoBuffer = fs.readFileSync(logoPath);
        const logoBase64 = logoBuffer.toString('base64');


        // 🔹 Format tanggal
        const formatDate = (dateString) => {
            if (!dateString) return '07 Januari 1969';
            const date = new Date(dateString);
            return date.toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
        };

        // 🔹 Data untuk template
        const templateData = {
            logoBase64: logoBase64,
            nomorSurat: surat.no_surat,
            ttd: surat.ttd,
            dataWarga: {
                name: surat.user_id?.name || 'AMIRUDDIN MOTTA',
                tempat_lahir: surat.user_id?.tmpt_lahir || 'Molawe',
                tgl_lahir_formatted: formatDate(surat.user_id?.tgl_lahir),
                nik: surat.user_id?.nik || '7471090701690001',
                jns_kelamin: surat.user_id?.jns_kelamin || 'Laki-Laki',
                agama: surat.user_id?.agama || 'Islam',
                pekerjaan: surat.user_id?.pekerjaan || 'Petani',
                kewarganegaraan: surat.user_id?.kewarganegaraan || 'WNI',
                pendidikan: surat.user_id?.pendidikan || 'Lainnya',
                alamat: surat.user_id?.alamat || 'Desa Awila RT.06 RW. 03',
            },

            dataAyah: {

                // sktm dan penghasilan 
                nama: ayah.ayah_namaAyah || '-',
                nik: ayah.ayah_nikAyah || '-',
                tempat_lahir: ayah.ayah_tempatLahirAyah || '-',
                tanggal_lahir: formatDate(ayah.ayah_tanggalLahirAyah),
                jenis_kelamin: ayah.ayah_jenisKelaminAyah || '-',
                agama: ayah.ayah_agamaAyah || '-',
                pekerjaan: ayah.ayah_pekerjaanAyah || '-',
                kewarganegaraan: ayah.ayah_kewarganegaraanAyah || '-',
                alamat: ayah.ayah_alamatAyah || '-',
                noKK: ayah.ayah_noKK || '-',

                // surat usaha
                namaUsaha: ayah.ayah_namaUsaha || '-',
                jenisUsaha: ayah.ayah_jenisUsaha || '-',
                alamatUsaha: ayah.ayah_alamatUsaha || '-',
            },

            dataSurat: {
                keperluan: surat.keperluan || 
                    'mendapatkan bantuan berupa rehab/perbaikan rumah tempat tinggal'
            },
            tanggalSekarang: new Date().toLocaleDateString('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            })
        };

        // 🔹 Replace placeholder pada template HTML
        Object.keys(templateData).forEach(key => {
            if (typeof templateData[key] === 'object') {
                Object.keys(templateData[key]).forEach(subKey => {
                    const placeholder = `{{${key}.${subKey}}}`;
                    const value = templateData[key][subKey];
                    htmlTemplate = htmlTemplate.replace(new RegExp(placeholder, 'g'), value);
                });
            } else {
                const placeholder = `{{${key}}}`;
                htmlTemplate = htmlTemplate.replace(new RegExp(placeholder, 'g'), templateData[key]);
            }
        });

        // 🔹 Opsi PDF
        const options = {
            // format: 'A4',
            orientation: 'portrait',
        };

        // 🔹 Generate PDF dari HTML
        pdf.create(htmlTemplate, options).toBuffer((err, buffer) => {
            if (err) {
                return res.status(500).json({
                    message: "Gagal membuat PDF",
                    error: err.message
                });
            }

            // 🔹 Kirim PDF ke client
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader(
                'Content-Disposition',
                `attachment; filename="Surat-${surat.user_id.name}.pdf"`
            );
            res.send(buffer);
        });

    } catch (error) {
        console.error("Error generate PDF:", error);
        res.status(500).json({
            message: "Gagal membuat PDF",
            error: error.message
        });
    }
};