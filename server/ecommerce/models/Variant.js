import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    sku: {
      type: String,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    attributes: {
      color: String,
      size: String,
      material: String,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    stock: {
      type: Number,
      required: true,
      min: 0,
    },
    image: String,
    images: [String],
    isActive: {
      type: Boolean,
      default: true,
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

// Check if variant is in stock
variantSchema.methods.isInStock = function (quantity = 1) {
  return this.stock >= quantity;
};

// Decrease stock
variantSchema.methods.decreaseStock = async function (quantity) {
  if (!this.isInStock(quantity)) {
    throw new Error('Insufficient stock');
  }
  this.stock -= quantity;
  await this.save();
};

// Increase stock
variantSchema.methods.increaseStock = async function (quantity) {
  this.stock += quantity;
  await this.save();
};

export default mongoose.model('Variant', variantSchema);