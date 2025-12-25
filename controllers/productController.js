const Category = require("../models/Category")
const Product = require("../models/Product")
const fs = require('fs');

exports.getProduct = async (req, res) => {
    try {
        const products = await Product.find().populate('id_category', 'name').limit(10)
        if(!products) return res.status(404).json({message: "Data not found"})
        res.status(200).json({message: 'success', data: products})
    } catch (error) {
        res.status(401).json({message: error.message})
    }

}

exports.createCategory = async (req, res) => {
    try {
        // ambil requies body
        const { id_category, name, price, description } = req.body

        // validasi
        if (!id_category || !name || !price || !description) {
            return res.status(404).json({message: "Data filed required"})
        }

        // cek kategori
        const category = await Category.findById(id_category)
        if(!category) return res.status(404).json({message: "id category not found"})

        const imagePath = req.file ? req.file.path : null

        const products = await Product.create({
            id_category,
            name,
            price,
            description,
            image: imagePath
        })

        res.status(200).json({message: "success", data: products})
       
    } catch (error) {
        res.status(401).json({message: error.message})
    }
}

exports.getProductId = async (req, res) => {
    try {
        const products = await Product.findById(req.params.id).populate('id_category', 'name')
        if(!products) return res.status(404).json({message: "Data product not found"})
        res.status(200).json({message: "success", data: products})
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

exports.updateCategory = async (req, res) => {
    try {
        const {id_category, name, price, description} = req.body

        if(!id_category || !name || !price || !description){
            return res.status(404).json({message: "filed is required"})
        }

        const products = await Product.findById(req.params.id)
        if (!products) return res.status(404).json({message: "data not found"})
        
        // hapus gambar lama
        if(products.image) fs.unlinkSync(products.image)

        const updatedData = {
            id_category: id_category || products.id_category,
            name: name || products.name,
            price: price || products.price,
            description: description || products.description,
            image: req.file ? req.file.path : products.image
        }

        const UpdatedProduct = await Product.findByIdAndUpdate(req.params.id, updatedData, {new : true})
        res.status(200).json({message: "success", data: UpdatedProduct})

    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

exports.deleteProduct = async (req, res) => {
    try {
        const products = await Product.findById(req.params.id)
        if(!products) return res.status(404).json({message: "data not found"})
        
        if(products.image) fs.unlinkSync(products.image)

        await Product.findByIdAndDelete(req.params.id)
        res.status(200).json({message: "success product deleted"})
    } catch (error) {
        res.status(500).json({message: error.message})
    }
}

