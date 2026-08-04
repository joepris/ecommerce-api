const bcrypt = require("bcrypt");
const nodemailer = require('nodemailer');
const jwt = require("jsonwebtoken");

const auth = require("../middleware/auth.js");
const User = require("../models/User.js");

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,  
        pass: process.env.GMAIL_APP_PASSWORD  
    }
});

module.exports.registerUser = (req, res, next) => {
    const {firstName, lastName, email, mobileNo, password } = req.body;

    if(typeof firstName !== "string" || typeof lastName !== "string"){
        return res.status(400).send({error: "First name or last name must be string"});
    }

    if(mobileNo.length !== 11){
        return res.status(400).send({error: "Mobile number invalid"});
    }

    if(!email.includes("@")){
        return res.status(400).send({error: "Email invalid"});
    }

    if(password.length < 8){
        return res.status(400).send({error: "Password must be  at least 8 characters"});
    }

    return User.findOne({ email: req.body.email })
    .then(result => {
        if(result){
            return res.status(409).send({error: "Duplicate email found."});
        }

        let newUser = new User ({
            firstName: firstName,
            lastName: lastName, 
            email: email, 
            mobileNo: mobileNo,
            password: bcrypt.hashSync(password, 10)
        });

        newUser.save();

        const verificationToken = jwt.sign({ email }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });
        // const confirmationUrl = `http://localhost:${process.env.PORT}/users/verify?token=${verificationToken}`;
        const confirmationUrl_Seth = `http://zuitt-bootcamp-prod-620-9810-cruzat.s3-website.us-east-1.amazonaws.com/verify?token=${verificationToken}`;
        const confirmationUrl_Joe = `http://zuitt-bootcamp-prod-620-9814-calpito.s3-website.us-east-1.amazonaws.com/verify?token=${verificationToken}`;
        const confirmationUrl_vercel = `https://vaultech-ecommerce.vercel.app/verify?token=${verificationToken}`;
        return transporter.sendMail({
            from: `"VaulTech" <${process.env.GMAIL_USER}>`,
            to: email,
            subject: "Confirm your account registration",
            html: `<p>Thank you for signing up! Please confirm your email address by clicking the link below:</p>
                    <a href="${confirmationUrl_Seth}">If registering through Sir Seth: ${confirmationUrl_Seth}</a>
                    <a href="${confirmationUrl_Joe}">If registering through Sir Joe: ${confirmationUrl_Joe}</a>
                    <a href="${confirmationUrl_vercel}">If registering through Vercel: ${confirmationUrl_vercel}</a>
                    <p>This link will expire in 1 hour.</p>`
        })
        .then((result) => {
            return res.status(201).send({message: "Registered Successfully. Verification has been sent through email"});
        })
    })
    .catch(next)
};

module.exports.verifyUser = (req, res, next) => {
    const { token } = req.query;

    if(!token){
        return res.status(404).send({error: "Missing token!"});
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);

    return User.findOne({email: decodedToken.email})
    .then((response)=>{
        if(!response){
            return res.status(404).send({error: "User not found!"});
        }

        response.isVerified = true;
        response.save()
        .then((result)=>{
            return res.status(200).send({message: "Account verified successfully! You can now close this tab and head back into login"});
        })
    })
    .catch(next)
};

module.exports.loginUser = (req, res, next) => {
    if(!req.body.email.includes('@')){
        return res.status(400).send({error: "Invalid email"})
    }

    return User.findOne({email: req.body.email})
    .then((result)=>{
        if(!result){
            return res.status(404).send({error: "No Email Found"});
        }

        if(!result.isVerified){
            return res.status(400).send({error: "Please verify your account before logging in"})
        }

        if(bcrypt.compareSync(req.body.password, result.password)){
            return res.status(200).send({message: "Log-in successful", access: auth.createAccessToken(result)})
        }else{
            return res.status(401).send({error: "Email and password do not match"});
        }
    })
    .catch(next)
}

module.exports.getProfile = (req, res, next) => {

	return User.findById(req.user.id)
		.then(user => {
			if (!user) {
				return res.status(404).send({ error: "User not found" });
			}

			user.password = undefined;
			return res.status(200).send({ user: user });
		})
		.catch(next);
};

module.exports.verifyPassword = (req, res, next) => {
	return User.findById(req.user.id)
		.then(user => {
			if (!user) {
				return res.status(404).send({ error: "User not found" });
			}

			if(bcrypt.compareSync(req.body.password, user.password)){
                return res.status(200).send({success: true})
            }else{
                return res.status(401).send({success: false, error: "Email and password do not match"});
            }
		})
		.catch(next);
};

module.exports.requestPassReset = (req, res, next) => {
    const {email} = req.body;
    return User.findOne({email: email})
    .then((response)=>{
        const userId = response._id;
        const verificationToken = jwt.sign({ email, userId }, process.env.JWT_SECRET_KEY, { expiresIn: '1h' });
        //const resetPassURL = `http://localhost:${process.env.PORT}/users/update-password?token=${verificationToken}`;
        const resetPassURL_Seth = `http://zuitt-bootcamp-prod-620-9810-cruzat.s3-website.us-east-1.amazonaws.com/update-password?token=${verificationToken}`;
        const resetPassURL_Joe = `http://zuitt-bootcamp-prod-620-9814-calpito.s3-website.us-east-1.amazonaws.com/update-password?token=${verificationToken}`;
        
        return transporter.sendMail({
        from: `"VaulTech" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: "VaulTech Account Password Reset",
        html: `<p>Thanks for requesting a password reset. To create a new password, just click the link below:</p>
                <a href="${resetPassURL_Seth}">If resetting in sir Seth's website: ${resetPassURL_Seth}</a>
                <a href="${resetPassURL_Joe}">If resetting in sir Joe's website: ${resetPassURL_Joe}</a>
                <p>This link will expire in 1 hour.</p>`
        })
        .then((result) => {
            return res.status(201).send({message: "Password reset link has been sent through email."});
        })
    })
    .catch(next)
}

module.exports.updatePassword = (req, res, next) => {
    const { token } = req.query;
    if(!token){
        return res.status(404).send({error: "Missing token!"});
    }

    const newPassword = req.body.newPassword;
	if (!newPassword) {
		return res.status(400).send({ error: "New password is required" });
	}

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
	return User.findById(req.user.id)
		.then(user => {
			if (!user) {
				return res.status(404).send({ error: "User not found" });
			}

			if (bcrypt.compareSync(newPassword, user.password)) {
				return res.status(400).send({ error: "New password must be different from the previous password" });
			}

			user.password = bcrypt.hashSync(newPassword, 10);
			return user.save().then(() => {
				return res.status(200).send({ message: "Password reset successfully" });
			});
		})
		.catch(next);
};

module.exports.setAsAdmin = (req, res, next) => {
	return User.findById(req.params.id)
		.then(user => {
			if (!user) {
				return res.status(404).send({ error: "User not found" });
			}

			return User.findByIdAndUpdate(
				req.params.id,
				{ isAdmin: !user.isAdmin },
				{ new: true }
			);
		})
		.then(updatedUser => {
			if (!updatedUser) return;
			return res.status(200).send({ updatedUser });
		})
		.catch(next);
};

module.exports.getAllUsers = async (req, res) => {
    try {
      const users = await User.find({}).select('_id firstName lastName isAdmin');
      
      return res.status(200).json({
        success: true,
        users
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Server error fetching users",
        error: error.message
      });
    }
  };

// old register code
/* module.exports.registerUser = (req, res, next) => {
    const {firstName, lastName, email, mobileNo, password } = req.body;

    if(typeof firstName !== "string" || typeof lastName !== "string"){
        return res.status(400).send({error: "First name or last name must be string"});
    }

    if(mobileNo.length !== 11){
        return res.status(400).send({error: "Mobile number invalid"});
    }

    if(!email.includes("@")){
        return res.status(400).send({error: "Email invalid"});
    }

    if(password.length < 8){
        return res.status(400).send({error: "Password must be  at least 8 characters"});
    }

    return User.findOne({ email: req.body.email })
    .then(result => {
        if(result){
            return res.status(409).send({error: "Duplicate email found."});
        }

        let newUser = new User ({
            firstName: firstName,
            lastName: lastName, 
            email: email, 
            mobileNo: mobileNo,
            password: bcrypt.hashSync(password, 10)
        })

        return newUser.save()
        .then((result) => {
            return res.status(201).send({message: "Registered Successfully"});
        })
    })
    .catch(next)
}; */
