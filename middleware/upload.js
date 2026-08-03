const multer = require("multer");

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const upload = multer({
	storage: multer.memoryStorage(),
	limits: { fileSize: MAX_IMAGE_SIZE },
	fileFilter: (req, file, cb) => {
		if (file.mimetype && file.mimetype.startsWith("image/")) {
			return cb(null, true);
		}
		return cb(new Error("Only image files are allowed"), false);
	}
});

const optionalProductImage = (req, res, next) => {
	upload.single("image")(req, res, (err) => {
		if (err instanceof multer.MulterError) {
			if (err.code === "LIMIT_FILE_SIZE") {
				return res.status(400).send({ error: "Image must be 5MB or smaller" });
			}
			return res.status(400).send({ error: err.message });
		}

		if (err) {
			return res.status(400).send({ error: err.message });
		}

		return next();
	});
};

module.exports = { optionalProductImage, MAX_IMAGE_SIZE };
