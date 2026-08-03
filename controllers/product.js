const Product = require("../models/Product.js");

const normalizeImage = (image) => {
	if (typeof image !== "string") {
		return undefined;
	}

	const trimmed = image.trim();
	return trimmed === "" ? null : trimmed;
};

module.exports.createProduct = (req, res, next) => {
	const { name, description, price, image } = req.body;
	const productImage = normalizeImage(image);

	return Product.findOne({ name: name })
		.then((response) => {
			if (response) {
				return res.status(409).send({ error: "Duplicate product found!" });
			}

			const newProduct = new Product({
				name: name,
				description: description,
				price: Number(price),
				image: productImage ?? null
			});

			return newProduct.save().then((createdProduct) => {
				return res.status(201).send({ createdProduct });
			});
		})
		.catch(next);
};

module.exports.getAllProducts = (req, res, next) => {
	return Product.find({})
		.then((products) => {
			if (products.length === 0) {
				return res.status(404).send({ message: "No product found from search" });
			}

			return res.status(200).send(products);
		})
		.catch(next);
};

module.exports.getAllActiveProducts = (req, res, next) => {
	return Product.find({ isActive: true })
		.then((products) => {
			if (products.length === 0) {
				return res.status(404).send({ message: "No product found from search" });
			}

			return res.status(200).send(products);
		})
		.catch(next);
};

module.exports.getProduct = (req, res, next) => {
	return Product.findById(req.params.productId)
		.then((product) => {
			if (!product) {
				return res.status(404).send({ message: "No product found from search" });
			}

			return res.status(200).send(product);
		})
		.catch(next);
};

module.exports.updateProduct = (req, res, next) => {
	const { productId } = req.params;
	const { name, description, price, image } = req.body;

	const updatedDetails = {
		name: name,
		description: description,
		price: Number(price)
	};

	const productImage = normalizeImage(image);
	if (productImage !== undefined) {
		updatedDetails.image = productImage;
	}

	return Product.findByIdAndUpdate(productId, updatedDetails)
		.then((response) => {
			if (!response) {
				return res.status(404).send({ error: "Product not found" });
			}

			return res.status(200).send({ success: true, message: "Product updated successfully" });
		})
		.catch(next);
};

module.exports.archiveProduct = (req, res, next) => {
	return Product.findOne({ _id: req.params.productId })
		.then((response) => {
			if (!response) {
				return res.status(404).send({ error: "Product not found" });
			}

			if (!response.isActive) {
				return res.status(200).send({ message: "Product already archived", archivedProduct: response });
			}

			response.isActive = false;
			return response.save().then(() => {
				return res.status(200).send({ success: true, message: "Product archived successfully" });
			});
		})
		.catch(next);
};

module.exports.activateProduct = (req, res, next) => {
	return Product.findOne({ _id: req.params.productId })
		.then((response) => {
			if (!response) {
				return res.status(404).send({ error: "Product not found" });
			}

			if (response.isActive) {
				return res.status(200).send({ message: "Product already activated", activatedProduct: response });
			}

			response.isActive = true;
			return response.save().then(() => {
				return res.status(200).send({ success: true, message: "Product activated successfully" });
			});
		})
		.catch(next);
};

module.exports.searchProductsByName = (req, res, next) => {
	const { name } = req.body;

	return Product.find({ name: { $regex: name, $options: "i" } })
		.then((response) => {
			return res.status(200).send(response);
		})
		.catch(next);
};

module.exports.searchProductsByPrice = (req, res, next) => {
	const minPrice = req.body.minPrice || 0;
	const maxPrice = req.body.maxPrice || 999999;

	return Product.find({ price: { $gte: minPrice, $lte: maxPrice } })
		.then((response) => {
			return res.status(200).send(response);
		})
		.catch(next);
};
