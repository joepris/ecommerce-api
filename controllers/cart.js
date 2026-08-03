const Cart = require("../models/Cart.js");

const calculateTotalPrice = (cartItems) => {
	return cartItems.reduce((total, item) => total + item.subtotal, 0);
};

module.exports.getUserCart = (req, res, next) => {
	return Cart.findOne({ userId: req.user.id })
		.then(foundCart => {
			if (!foundCart) {
				return res.status(404).send({ message: "Cart not found" });
			}

			return res.status(200).send({ cart: foundCart });
		})
		.catch(next);
};

module.exports.addToCart = (req, res, next) => {
    const {productId, price, quantity, subtotal} = req.body
    const itemToPush = {
        productId: productId,
        quantity: quantity,
        subtotal: subtotal
    }
    return Cart.findOne({userId: req.user.id})
    .then((cart)=>{
        if(!cart){
            const emptyCartItems = [itemToPush];
            const newCart = new Cart({
                userId: req.user.id,
                cartItems: emptyCartItems,
                totalPrice: subtotal
            })
            return newCart.save()
            .then((result)=>{
                return res.status(201).send({message: "New cart created and item added successfully", cart: result});
            })
        }

        const productExistsInCart = cart.cartItems.some(product => product.productId === productId)

        if(productExistsInCart){
            const index = cart.cartItems.findIndex(product => product.productId === productId);
            cart.cartItems[index].quantity += quantity
            cart.cartItems[index].subtotal += subtotal
            cart.totalPrice += subtotal

            return cart.save()
            .then((result)=>{
                return res.status(201).send({message: "Item added to cart successfully (product already exists)", cart: result});
            })
        }

        cart.cartItems.push(itemToPush);
        cart.totalPrice += subtotal
        return cart.save()
        .then((result)=>{
            return res.status(201).send({message: "Item added to cart successfully", cart: result});
        })
    })
    .catch(next)
};

module.exports.changeProductQuantity = (req, res, next) => {
    const { productId, quantity, subtotal } = req.body;

    return Cart.findOne({ userId: req.user.id })
    .then((cart) => {
        if (!cart) {
            return res.status(404).send({ error: "Cart not found" });
        }

        const index = cart.cartItems.findIndex(product => product.productId === productId);

        if (index === -1) {
            return res.status(404).send({ error: "Item not found in cart" });
        }

        cart.cartItems[index].quantity = quantity;
        cart.cartItems[index].subtotal = subtotal;
        cart.totalPrice = calculateTotalPrice(cart.cartItems);

        return cart.save()
        .then((result) => {
            return res.status(200).send({ message: "Item quantity updated successfully", updatedCart: result });
        });
    })
    .catch(next);
};

module.exports.removeProductFromCart = (req, res, next) => {
    return Cart.findOne({ userId: req.user.id })
    .then((cart) => {
        if (!cart) {
            return res.status(404).send({ error: "Cart not found" });
        }

        const index = cart.cartItems.findIndex(product => product.productId === req.params.productId);


        if (index === -1) {
            return res.status(404).send({ error: "Item not found in cart" });
        }

        cart.cartItems.splice(index, 1);
        cart.totalPrice = calculateTotalPrice(cart.cartItems);

        return cart.save()
        .then((result) => {
            return res.status(200).send({ message: "Item removed from cart successfully", updatedCart: result });
        });
    })
    .catch(next);
};

module.exports.clearCart = (req, res, next) => {
    return Cart.findOneAndUpdate({ userId: req.user.id }, {cartItems: [], totalPrice: 0}, {returnDocument: "after"})
    .then((cart) => {
        if (!cart) {
            return res.status(404).send({ error: "Cart not found" });
        }

        return res.status(200).send({ message: "Cart cleared successfully", cart: cart});
    })
    .catch(next);
};
