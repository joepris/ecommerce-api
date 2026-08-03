const Order = require("../models/Order.js");
const Cart = require("../models/Cart.js");

module.exports.createOrder = (req, res, next) => {
    return Cart.findOne({ userId: req.user.id })
    .then((cart) => {
        if (!cart) {
            return res.status(404).send({ error: "No cart found" });
        }

        if (cart.cartItems.length === 0) {
            return res.status(400).send({ error: "No Items to Checkout" });
        }

        const productsOrdered = cart.cartItems.map(item => ({
            productId: item.productId,
            quantity: item.quantity,
            subTotal: item.subtotal
        }));

        const newOrder = new Order({
            userId: req.user.id,
            productsOrdered: productsOrdered,
            totalPrice: cart.totalPrice
        });

        return newOrder.save()
        .then(() => {
            return Cart.findByIdAndDelete(cart._id)
            .then(() => {
                return res.status(201).send({ message: "Ordered Successfully" });
            });
        });
    })
    .catch(next)
};

module.exports.getOrders = (req, res, next) => {
    return Order.find({userId: req.user.id})
    .then((orders)=>{
        if(orders.length === 0){
            return res.status(404).send({message: "No orders found"});
        }

        return res.status(200).send({ orders: orders });
    })
    .catch(next)

};

module.exports.getAllOrders = (req, res, next) => {
    return Order.find({})
    .then((orders)=>{
        if(orders.length === 0){
            return res.status(404).send({message: "No orders found"});
        }

        return res.status(200).send({ orders: orders });
    })
    .catch(next)

};
