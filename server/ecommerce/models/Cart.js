import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variantId: mongoose.Schema.Types.ObjectId,
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const cartSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    totalQty: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate totals
cartSchema.methods.calculateTotals = function () {
  this.totalQty = this.items.reduce((sum, item) => sum + item.quantity, 0);
  this.totalPrice = this.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
};

// Add item to cart
cartSchema.methods.addItem = function (item) {
  const existingItem = this.items.find(
    (i) => i.productId.toString() === item.productId.toString() &&
           i.variantId?.toString() === item.variantId?.toString()
  );

  if (existingItem) {
    existingItem.quantity += item.quantity;
  } else {
    this.items.push(item);
  }

  this.calculateTotals();
};

// Remove item from cart
cartSchema.methods.removeItem = function (productId, variantId) {
  this.items = this.items.filter(
    (item) =>
      item.productId.toString() !== productId.toString() ||
      item.variantId?.toString() !== variantId?.toString()
  );
  this.calculateTotals();
};

// Clear cart
cartSchema.methods.clear = function () {
  this.items = [];
  this.calculateTotals();
};

export default mongoose.model('Cart', cartSchema);