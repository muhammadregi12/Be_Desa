const express = require("express")
const router = express.Router()
const authController = require('../controllers/authController');
const suratController = require('../controllers/suratController');
const laporanController = require('../controllers/laporanController');
const categoryController = require('../controllers/categoryController');
const productController = require('../controllers/productController');
const dashboardController = require('../controllers/dashboardController');


const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// authentikasi
router.post("/register", authController.register)
router.post("/login", authController.login)
router.post("/logout", authMiddleware, authController.logout)

// update profil
router.get("/profil/:id", authMiddleware, authController.getUserById)
router.put("/profil/:id", authMiddleware, authController.updateProfil)

router.get('/getUser', authMiddleware, authController.getUser)

// proses surat
router.get('/getSurat', authMiddleware, suratController.getSurat)
router.get('/getSuratById/:id', authMiddleware, suratController.getSuratById)
router.post('/reqSurat', authMiddleware, suratController.reqSurat)
router.put('/accSurat/:id', authMiddleware, suratController.accSurat)
router.put('/tolakSurat/:id', authMiddleware, suratController.tolakSurat)

// dashboard
router.get('/countDashboard', authMiddleware, dashboardController.dashboardCount)
router.get('/countDashboardWarga', authMiddleware, dashboardController.dashboardCountWarga)
router.get('/activity/dashboard', authMiddleware, dashboardController.activityDashboard)
router.get('/statistik/bulanan', authMiddleware, dashboardController.statistikBulanan)

// laporan
router.post('/laporanHarian', authMiddleware, laporanController.laporanHarian)
router.post('/laporanMingguan', authMiddleware, laporanController.laporanMingguan)
router.post('/laporanBulanan', authMiddleware, laporanController.laporanBulanan)
router.post('/laporanTahunan', authMiddleware, laporanController.laporanTahunan)

// cetak pdf surat
router.get('/pdf/:id', authMiddleware, laporanController.generatePDF);
// router.get('/pdf/:id', authMiddleware, laporanController.generatePDFPuppeteer);

// category
router.get("/categories", authMiddleware, categoryController.getCategory)
router.post("/categories", authMiddleware, categoryController.createCategory)
router.get("/categories/:id", authMiddleware, categoryController.getCategoryId)
router.put("/categories/:id", authMiddleware, categoryController.updateCategory)
router.delete("/categories/:id", authMiddleware, categoryController.deleteCategory)

// products
router.get("/products", authMiddleware, productController.getProduct)
router.post("/products", authMiddleware, upload.single('image'), productController.createCategory)
router.get("/products/:id", authMiddleware, productController.getProductId)
router.put("/products/:id", authMiddleware, upload.single('image'), productController.updateCategory)
router.delete("/products/:id", authMiddleware, productController.deleteProduct)

module.exports = router;