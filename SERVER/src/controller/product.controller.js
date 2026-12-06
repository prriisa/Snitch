import productModel from "../model/product.model.js"
import uploadFiles, { DeleteFiles } from "../services/storage.service.js"

export const createNewProductController = async (req, res) => {
    const uploadedImgs = []
    try {
        const { title, description, price, sizes, gender, category } = req.body
        const idempotencyKey = req.get("Idempotency-Key")
        if (idempotencyKey && !/^[a-zA-Z0-9_-]{16,100}$/.test(idempotencyKey)) {
            return res.status(400).json({ message: "Invalid product request key." })
        }
        if (idempotencyKey) {
            const existingProduct = await productModel.findOne({ idempotencyKey, seller: req.user.id })
            if (existingProduct) {
                return res.status(200).json({ message: "Product already listed.", data: { product: existingProduct } })
            }
        }
        const files = req.files || []

        const uploadResults = await Promise.allSettled(files.map((file) => uploadFiles(file.buffer, file.originalname)))
        for (const result of uploadResults) {
            if (result.status === "fulfilled") {
                uploadedImgs.push({ url: result.value.url, fileId: result.value.fileId })
            }
        }
        const failedUpload = uploadResults.find((result) => result.status === "rejected")
        if (failedUpload) {
            await Promise.all(uploadedImgs.map((image) => DeleteFiles(image.fileId)))
            uploadedImgs.length = 0
            throw failedUpload.reason
        }

        const productData = {
            title,
            description,
            price,
            sizes,
            images: uploadedImgs,
            gender,
            category,
            seller: req.user.id
        }
        if (idempotencyKey) productData.idempotencyKey = idempotencyKey
        let product
        try {
            product = await productModel.create(productData)
        } catch (error) {
            if (error.code !== 11000 || !idempotencyKey) throw error
            await Promise.all(uploadedImgs.map((image) => DeleteFiles(image.fileId)))
            uploadedImgs.length = 0
            product = await productModel.findOne({ idempotencyKey, seller: req.user.id })
            if (!product) throw error
        }

        return res.status(201).json({
            message: "product listed successfully",
            data: { product }
        })


    } catch (error) {
        console.error(error)

        for (const image of uploadedImgs) {
            try {
                await DeleteFiles(image.fileId);
            } catch (deleteError) {
                console.log("Uploaded image cleanup failed:", deleteError);
            }
        }

        return res.status(500).json({
            message: "internal server error"
        });
    }
}

export const fetchAllProductController = async (req, res) => {
    try {

        const isPaginated = req.query.page !== undefined || req.query.limit !== undefined

        if (!isPaginated) {
            const allProducts = await productModel.find()

            return res.status(200).json({
                message: "all products data fetched successfully",
                data: {
                    allProducts
                }
            })
        }

        const page = Number(req.query.page ?? 1)
        const requestedLimit = Number(req.query.limit ?? 15)
        if (!Number.isInteger(page) || page < 1 || !Number.isInteger(requestedLimit) || requestedLimit < 1) {
            return res.status(400).json({ message: "Page and limit must be positive integers." })
        }
        const limit = Math.min(requestedLimit, 100)
        const filter = {}

        if (typeof req.query.category === "string" && req.query.category.trim()) {
            const categoryAliases = {
                shirt: ["Shirt", "shirts"],
                top: ["Top", "tops"],
                "t-shirt": ["T-Shirt", "T-Shirts", "T-Shirt | Polo"],
                jean: ["Jean", "Jeans"],
                trouser: ["Trouser", "Trousers"],
                "cargo pant": ["Cargo pant", "Cargo pants"],
                jogger: ["Jogger", "Joggers"],
                short: ["Short", "Shorts"],
                overshirt: ["Overshirt", "Overshirts"],
                perfume: ["Perfume", "Perfumes"],
                accessory: ["Accessory", "Accessories"],
                bag: ["Bag", "Bags"],
                belt: ["Belt", "Belts"],
                sunglass: ["Sunglass", "Sunglasses"],
                sweater: ["Sweater", "Sweaters"],
                jacket: ["Jacket", "Jackets"]
            }
            const category = req.query.category.trim()
            filter.category = { $in: categoryAliases[category.toLowerCase()] || [category] }
        }

        const search = typeof req.query.search === "string"
            ? req.query.search.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
            : ""
        const searchWords = search.split(/\s+/).filter(Boolean)
        const underPrice = search.match(/\b(?:under|below)\s+(\d+(?:\.\d+)?)\b/)
        const overPrice = search.match(/\b(?:over|above)\s+(\d+(?:\.\d+)?)\b/)
        const ignoredTerms = new Set(["for", "the", "under", "below", "over", "above", "less", "than", "men", "man", "women", "woman", "unisex"])
        const terms = searchWords
            .map((term) => term.endsWith("s") && !term.endsWith("ses") ? term.slice(0, -1) : term)
            .filter((term) => !ignoredTerms.has(term) && !/^\d+(?:\.\d+)?$/.test(term))
            .slice(0, 10)

        if (terms.length) {
            filter.$and = terms.map((term) => ({
                title: { $regex: term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" }
            }))
        }

        const queryGender = searchWords.some((term) => ["women", "woman", "womens"].includes(term))
            ? "female"
            : searchWords.some((term) => ["men", "man", "mens"].includes(term))
                ? "male"
                : searchWords.includes("unisex") ? "unisex" : ""
        const gender = typeof req.query.gender === "string" && req.query.gender
            ? req.query.gender
            : queryGender
        if (gender) {
            filter.gender = gender === "unisex" ? { $in: ["unisex", "neutral"] } : gender
        }

        const minPriceValue = req.query.minPrice !== undefined && req.query.minPrice !== ""
            ? Number(req.query.minPrice)
            : overPrice ? Number(overPrice[1]) : null
        const maxPriceValue = req.query.maxPrice !== undefined && req.query.maxPrice !== ""
            ? Number(req.query.maxPrice)
            : underPrice ? Number(underPrice[1]) : null
        if ((minPriceValue !== null && (!Number.isFinite(minPriceValue) || minPriceValue < 0))
            || (maxPriceValue !== null && (!Number.isFinite(maxPriceValue) || maxPriceValue < 0))
            || (minPriceValue !== null && maxPriceValue !== null && minPriceValue > maxPriceValue)) {
            return res.status(400).json({ message: "The price range is invalid." })
        }
        if (minPriceValue !== null || maxPriceValue !== null) {
            filter["price.amount"] = {}
            if (minPriceValue !== null) filter["price.amount"].$gte = minPriceValue
            if (maxPriceValue !== null) filter["price.amount"].$lte = maxPriceValue
        }

        const sortFields = { price: "price.amount", title: "title", createdAt: "createdAt" }
        const sortField = typeof req.query.sort === "string" ? sortFields[req.query.sort] : null
        const sortOrder = req.query.order === "asc" ? 1 : -1
        const sort = sortField ? { [sortField]: sortOrder, _id: 1 } : { _id: 1 }
        const skip = (page - 1) * limit
        const [allProducts, total] = await Promise.all([
            productModel.find(filter).sort(sort).skip(skip).limit(limit),
            productModel.countDocuments(filter)
        ])

        res.status(200).json({
            message: "all products data fetched successfully",
            data: {
                allProducts,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit),
                    hasMore: skip + allProducts.length < total
                }
            }
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "internal server error"
        })
    }
}

export const fetchSingleProductController = async (req, res) => {
    try {

        const id = req.productId

        const product = await productModel.findById(id)

        if (!product) {
            return res.status(404).json({
                message: "Product Not FOUND"
            })
        }

        res.status(200).json({
            message: "Product Fetch Successfully",
            data: {
                product
            }
        })
    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "internal Server error"
        })
    }
}

export const deleteProductController = async (req, res) => {

    try {

        const id = req.productId

        const deletedProduct = await productModel.findByIdAndDelete(id)

        for (let image of deletedProduct.images) {
            await DeleteFiles(image.fileId)
        }

        res.status(200).json({
            message: "product deleted successfully",
            data: {
                product: deletedProduct
            }
        })

    } catch (error) {
        console.log(error)
        res.status(500).json({
            message: "internal server error"
        })
    }

}

export const updateProductController = async (req, res) => {
    const uploadedImgs = []
    try {
        const product = await productModel.findById(req.productId)

        if (!product) {
            return res.status(404).json({
                message: "Product not Found"
            })
        }

        const { title, description, price, sizes, images } = req.body
        const newImages = req.files || []

        const parsedImages = Array.isArray(images) ? images : JSON.parse(images)

        if (parsedImages.length > 5) {
            return res.status(400).json({
                message: "A product can have at most 5 images",
            });
        }

        const formDataExistingFileIds = parsedImages.filter(img => img.type === "existing").map(img => img.fileId)

        const productFileIds = product.images.map(img => img.fileId)

        const invalidFileId = formDataExistingFileIds.some(fileId => !productFileIds.includes(fileId))

        if (invalidFileId) {
            return res.status(400).json({
                message: "Invalid existing image"
            })
        }

        const newImageEntries = parsedImages.filter(img => img.type === "new")

        if (newImageEntries.length !== newImages.length) {
            return res.status(400).json({
                message: "New images count mismatch"
            })
        }

        const finalImages = parsedImages.filter(img => img.type === "existing").map(img => product.images.find(pImg => pImg.fileId === img.fileId))

        if (finalImages.length + newImages.length > 5) {
            return res.status(400).json({
                message: "A product can have at most 5 images",
            });
        }

        for (let img of newImages) {
            let response = await uploadFiles(img.buffer, img.originalname)

            uploadedImgs.push({
                url: response.url,
                fileId: response.fileId
            })
        }

        finalImages.push(...uploadedImgs)

        const removedImages = product.images.filter(dbImg => !finalImages.some(fImg => fImg.fileId === dbImg.fileId))

        product.title = title
        product.description = description
        product.price = price
        product.sizes = sizes
        product.gender = req.body.gender
        product.category = req.body.category
        product.images = finalImages

        await product.save()

        for (const image of removedImages) {
            try {
                await DeleteFiles(image.fileId);
            } catch (error) {
                console.log("ImageKit deletion failed:", error);
            }
        }


        res.status(200).json({
            message: "product updated successfully",
            data: { product }
        })

    } catch (error) {
        console.error(error)

        for (const image of uploadedImgs) {
            try {
                await DeleteFiles(image.fileId);
            } catch (deleteError) {
                console.log("Uploaded image cleanup failed:", deleteError);
            }
        }

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}