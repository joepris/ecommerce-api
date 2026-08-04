const express = require("express");
const router = express.Router();
const passport = require("passport");
const userController = require("../controllers/user");
const { verify, verifyAdmin } = require("../middleware/auth");
const { isLoggedIn } = require("../middleware/auth");
const jwt = require("jsonwebtoken");

function normalizeFrontend(url) {
    if (!url) return null;
    return String(url).replace(/\/$/, "");
}

function originFromReferer(referer) {
    if (!referer) return null;
    try {
        return new URL(referer).origin;
    } catch {
        return null;
    }
}

const DEFAULT_FRONTENDS = [
    "http://localhost:5173",
    "http://zuitt-bootcamp-prod-620-9810-cruzat.s3-website.us-east-1.amazonaws.com",
    "http://zuitt-bootcamp-prod-620-9814-calpito.s3-website.us-east-1.amazonaws.com",,
    "https://vaultech-ecommerce.vercel.app"
];

const ALLOWED_FRONTENDS = [...new Set([
    ...DEFAULT_FRONTENDS,
    ...(process.env.FRONTEND_URLS || "")
        .split(",")
        .map((url) => normalizeFrontend(url.trim()))
        .filter(Boolean),
    normalizeFrontend(process.env.FRONTEND_URL),
].filter(Boolean))];

function resolveFrontend(url) {
    const normalized = normalizeFrontend(url);
    if (normalized && ALLOWED_FRONTENDS.includes(normalized)) {
        return normalized;
    }
    return normalizeFrontend(process.env.FRONTEND_URL) || ALLOWED_FRONTENDS[0];
}

function getRequestFrontend(req) {
    return resolveFrontend(
        req.query.frontend || originFromReferer(req.get("Referer"))
    );
}

router.post("/register", userController.registerUser);
router.get("/verify", userController.verifyUser);

router.get("/all", verify, verifyAdmin, userController.getAllUsers);

router.post("/login", userController.loginUser);

router.get("/details", verify, userController.getProfile);
router.post('/verify-password', verify, userController.verifyPassword)

router.post("/request-password", userController.requestPassReset);
router.patch("/update-password", verify, userController.updatePassword);

router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.setAsAdmin);

router.get('/google', (req, res, next) => {
    const frontendUrl = getRequestFrontend(req);
    passport.authenticate('google', {
        scope: ['email', 'profile'],
        prompt: "select_account",
        state: encodeURIComponent(frontendUrl)
    })(req, res, next);
});

router.get('/google/callback',
    (req, res, next) => {
        const frontendUrl = resolveFrontend(
            req.query.state ? decodeURIComponent(req.query.state) : null
        );
        passport.authenticate('google', {
            failureRedirect: `${frontendUrl}/failed`
        })(req, res, next);
    },
    function (req, res) {
        const frontendUrl = resolveFrontend(
            req.query.state ? decodeURIComponent(req.query.state) : null
        );

        try {
            const email = req.user.email;

            if (!email) {
                return res.redirect(`${frontendUrl}/failed?error=no_email`);
            }

            const payload = {
                id: req.user._id,
                email: email,
                firstName: req.user.firstName,
                lastName: req.user.lastName
            };

            const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, { expiresIn: "24h" });

            return res.redirect(`${frontendUrl}/?token=${token}`);

        } catch (error) {
            console.error("JWT creation error during Google login redirection loop:", error);
            return res.redirect(`${frontendUrl}/failed`);
        }
    }
);



router.get("/failed", (req, res) => {
    console.log('User is not authenticated');
    res.send("Failed")
})

router.get("/success",isLoggedIn, (req, res) => {
    console.log('You are logged in');
    console.log(req.user);
    res.send(`Welcome ${req.user.displayName}`)
})

router.get("/logout", (req, res) => {

    req.session.destroy((err) => {
        if (err) {
            console.log('Error while destroying session:', err);
        } else {
            req.logout(() => {
                console.log('You are logged out');
                res.redirect('/');
            });
        }
    });
});

module.exports = router;
