const multer = require('multer');
const path = require('path');
const fs = require('fs');

// atur penyimpanan
const storage = multer.diskStorage({
    destination: function(req, file, cb) {
        let folder = "uploads/"

        if (req.originalUrl.includes("products")) {
            folder = "uploads/products/"
        }

        if (!fs.existsSync(folder)) {
            fs.mkdirSync(folder, {recursive: true})
        }

        cb(null, folder)
    },

    filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname))
  },
})

// filter jenis file
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)

    if (extname && mimetype) {
        cb(null, true)
    }else {
        cb(new Error("Only Jpeg, jpg, png allowed"))
    }
}

// filter ukuran file
const upload = multer({
    storage, fileFilter, limits: { fileSize: 1 * 1024 * 1024 }
})

module.exports = upload