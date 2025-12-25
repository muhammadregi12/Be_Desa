const Category = require("../models/Category")

exports.getCategory = async (req, res) => {
    try {
        const categories = await Category.find().limit(10)
        res.status(200).json({message: "Success", data: categories})
    } catch (error) {
        res.status(401).json({message: error.message})
    }
    
}

exports.createCategory = async(req, res) => {
    try {
        const { name } = req.body

        if(!name){
            return res.status(401).json({message: "field wajib diisi"})
        }

        const categories = await Category.create({name})
        res.status(200).json({message: "Category Created", data: categories})

    } catch (error) {
        res.status(401).json({message: error.message})
    }
}

exports.getCategoryId = async (req, res) => {
    try {

        const categories = await Category.findById(req.params.id)
        
        if(!categories) return res.status(404).json({message: "Data not found"})

        res.status(200).json({
        message: "Success", 
        data: categories
    })

    } catch (error) {
        res.status(400).json({message: error.message})
    }
}

exports.updateCategory = async(req, res) => {
    try {
        const {name} = req.body
        const categories = await Category.findByIdAndUpdate(
            req.params.id, {name}, {new: true})
        if(!categories) return res.status(404).json({message: "Data id not found"})
        res.status(200).json({message: "Category Updated", data: categories})

    } catch (error) {
        res.status(401).json({message: error.message})
    }
}

exports.deleteCategory = async (req, res) => {
    try {
        const categories = await Category.findByIdAndDelete(req.params.id)
        if(!categories) return res.status(404).json({message: "data not found"})
        res.status(200).json({message: "category deleted"})
    } catch (error) {
        res.status(401).json({message: error.message})
    }
}