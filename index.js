const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors"); 
const passport = require("passport");
const session = require("express-session");
require("dotenv").config();
require("./passport");

const userRoutes = require("./routes/user");
const productRoutes = require("./routes/product");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/order");
const { errorHandler } = require("./middleware/auth");

const app = express();
app.set("trust proxy", 1);

const corsOptions = {
    origin: ['http://localhost:8000/', 
        "localhost:3000/", 
        "http://localhost:5173/", 
        "http://zuitt-bootcamp-prod-620-9810-cruzat.s3-website.us-east-1.amazonaws.com/",
        "http://zuitt-bootcamp-prod-620-9814-calpito.s3-website.us-east-1.amazonaws.com/"
    ],
    credentials: true,
    optionsSuccessStatus: 200
  }

app.use(cors());

app.use(session({
    secret: process.env.CLIENT_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: true,
      sameSite: "none"
    }
}))

mongoose.connect(process.env.MONGODB_STRING);
let db = mongoose.connection;
db.on("error", console.error.bind(console, "can not connect to database"));
db.once("open", () => console.log("Connected to the database"));

app.use(passport.initialize());
app.use(passport.session());

app.use(express.json());

app.use("/users", userRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use(errorHandler);

if(require.main == module){
  app.listen(process.env.PORT || 3000, () => console.log(`Server is running at port ${process.env.PORT || 3000}`));
}

module.exports = {app, mongoose}