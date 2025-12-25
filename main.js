    require("dotenv").config()

    const express = require("express")
    const mongoose = require("mongoose")
    const cors = require("cors")
    const path = require("path")

    const app = express()

    // cors api agar bisa diakses
    app.use(cors({
        origin : "http://localhost:5173",
        credentials : true
    }))

    // json data
    app.use(express.json())
    app.use(express.urlencoded({ extended: true }))

    // Routes
    const routes = require("./routes/route")
    app.use("/api", routes)

    
    // tampilkan folder upload agar bisa diakses dari frontend
    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

    // route halaman
    app.get('/', (req, res) => {
    res.send('Hello World!')
    })

    // database
    mongoose.connect(process.env.MONGO_URL)
        .then(() => console.log("MongoDB Connected"))
        .catch(err => console.log(err))

    // jalankan server
    const PORT = process.env.PORT || 3000
    app.listen(PORT, () => console.log(`Server Running ${PORT}`))