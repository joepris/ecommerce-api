const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
	firstName: {
		type: String,
		required: [true, "Firstname is Required"]
	},
	lastName: {
		type: String,
		required: [true, "Lastname is Required"]
	},
	email: {
		type: String,
		required: [true, "email is Required"]
	},
	mobileNo: {
		type: String,
		required: [true, "Mobile number is Required"]
	},
	password: {
		type: String,
		required: [true, "Password is Required"]
	},
	isAdmin : {
		type: Boolean,
		default: false
	},
    isVerified: {
        type: Boolean,
        default: false
    }
})

module.exports = mongoose.model("user", userSchema);