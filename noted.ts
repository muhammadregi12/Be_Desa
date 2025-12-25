

        if (req.originalUrl.includes("products")) {
            folder = "uploads/products/"
        }

products diambil dari url get route kayakk 
router.get("/products", authMiddleware, productController.getProduct)

router.post("/products", authMiddleware, upload.single('image'), productController.createCategory)
upload diambil dari class paling atas... dan single('image') diambil dari kolom database

