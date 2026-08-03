require("dotenv").config();

const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;
const User = require("./models/User");

passport.use(new GoogleStrategy({
    clientID: process.env.CLIENT_ID,
    clientSecret: process.env.CLIENT_SECRET,
    callbackURL: "https://ygvhinb8yd.execute-api.us-east-2.amazonaws.com/production/users/google/callback",
    proxy: true,
    passReqToCallback: true,
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email"
    ]
  },
  async (request, accessToken, refreshToken, profile, done) => {
    try {
        const email = profile.emails && profile.emails[0] ? profile.emails[0].value : null;

        if (!email) {
            return done(new Error("No email found in Google profile"), null);
        }

        let user = await User.findOne({ email: email });

        if (!user) {
            user = new User({
                firstName: profile.name.givenName || "Google",
                lastName: profile.name.familyName || "User",
                email: email,
                mobileNo: "00000000000",
                password: Math.random().toString(36).slice(-10) + "Aa1!"
            });
            await user.save();
        }

        return done(null, user);

    } catch (error) {
        console.error("Database error during Google strategy execution:", error);
        return done(error, null);
    }
  }
));

passport.serializeUser(function(user, done) {
    return done(null, user);
});

passport.deserializeUser(function(user, done) {
    return done(null, user);
});
