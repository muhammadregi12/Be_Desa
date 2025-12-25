const Surat = require("../models/Surat")
const User = require("../models/User")

exports.dashboardCount = async (req, res) => {
    try {
        const suratMasuk = await Surat.countDocuments({
            status_surat: 'pending'
        })

        const suratAcc = await Surat.countDocuments({
            status_surat: 'selesai'
        })

        const tolakSurat = await Surat.countDocuments({
            status_surat: 'ditolak'
        })
        
        const user = await User.countDocuments()

        return res.status(200).json({
            message: 'success',
            data: {
                surat_masuk: suratMasuk,
                suratAcc: suratAcc,
                tolakSurat: tolakSurat,
                jmlh_user: user
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.activityDashboard = async (req, res) => {
    try {
        // Ambil aktivitas dari berbagai sumber
        const recentActivities = [];
        
        // 1. Aktivitas dari tabel surat (verifikasi/penolakan)
        const recentSurat = await Surat.find({
            status_surat: { $in: ['selesai', 'ditolak'] },
            updatedAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // 7 hari terakhir
        })
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate('user_id', 'name')
        
        recentSurat.forEach(surat => {
            recentActivities.push({
                type: surat.status_surat === 'selesai' ? 'verifikasi' : 'ditolak',
                message: surat.status_surat === 'selesai' 
                    ? `Surat ${surat.jenis_surat} disetujui untuk ${surat.user?.nama || 'warga'}`
                    : `Surat ${surat.jenis_surat} ditolak`,
                createdAt: surat.updatedAt,
                referenceId: surat._id
            })
        })
        
        // 2. Aktivitas user baru
        const newUsers = await User.find({
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        })
        .sort({ createdAt: -1 })
        .limit(3)
        
        newUsers.forEach(user => {
            recentActivities.push({
                type: 'user',
                message: `Warga baru terdaftar: ${user.nama}`,
                createdAt: user.createdAt,
                referenceId: user._id
            })
        })
        
        // 3. Pengajuan baru
        const newSubmissions = await Surat.find({
            status_surat: 'pending',
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // 24 jam terakhir
        })
        .sort({ createdAt: -1 })
        .limit(3)
        .populate('user', 'name')
        
        newSubmissions.forEach(surat => {
            recentActivities.push({
                type: 'pengajuan',
                message: `Pengajuan baru: ${surat.jenis_surat} dari ${surat.user?.nama || 'warga'}`,
                createdAt: surat.createdAt,
                referenceId: surat._id
            })
        })
        
        // Sort semua aktivitas berdasarkan waktu
        recentActivities.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        
        // Ambil 10 aktivitas terbaru
        const latestActivities = recentActivities.slice(0, 5)
        
        return res.status(200).json({
            message: 'success',
            data: latestActivities
        })
        
    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

exports.statistikBulanan = async (req, res) => {
    try {
        const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
        
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0);
        
        // Agregasi per minggu
        const weeklyStats = await Surat.aggregate([
            {
                $match: {
                    createdAt: {
                        $gte: startDate,
                        $lte: endDate
                    }
                }
            },
            {
                $group: {
                    _id: {
                        week: { $week: "$createdAt" },
                        year: { $year: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            {
                $project: {
                    week: "$_id.week",
                    count: 1,
                    _id: 0
                }
            },
            {
                $sort: { week: 1 }
            }
        ]);
        
        // Format data untuk chart
        const formattedStats = weeklyStats.map(stat => ({
            week: stat.week,
            count: stat.count
        }));
        
        // Isi data kosong untuk minggu yang tidak ada data
        const result = [];
        const firstWeek = Math.min(...weeklyStats.map(s => s.week));
        const lastWeek = Math.max(...weeklyStats.map(s => s.week));
        
        for (let week = firstWeek; week <= lastWeek; week++) {
            const existingStat = formattedStats.find(s => s.week === week);
            result.push({
                week: `Minggu ${week - firstWeek + 1}`,
                count: existingStat ? existingStat.count : 0
            });
        }
        
        return res.status(200).json({
            message: 'success',
            data: result
        });
        
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};


// warga
exports.dashboardCountWarga = async (req, res) => {
    try {
        const userId = req.user.id

        const suratMasuk = await Surat.countDocuments({
            status_surat: 'pending',
            user_id: userId
        })

        const suratAcc = await Surat.countDocuments({
            status_surat: 'selesai',
            user_id: userId
        })

        const tolakSurat = await Surat.countDocuments({
            status_surat: 'ditolak',
            user_id: userId
        })

        const countPengajuan = await Surat.countDocuments({
            user_id: userId
        })

        return res.status(200).json({
            message: 'success',
            data: {
                surat_masuk: suratMasuk,
                suratAcc: suratAcc,
                tolakSurat: tolakSurat,
                jmlh_pengajuan: countPengajuan
            }
        })

    } catch (error) {
        return res.status(500).json({
            message: error.message
        })
    }
}

