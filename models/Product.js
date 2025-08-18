import mongoose from 'mongoose';

const priceSchema = new mongoose.Schema({
  label: { type: String, required: true },
  price: { type: Number, required: true },
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  image: { type: String },
  prices: { type: [priceSchema], required: true },
  flavours: { type: [String], default: [] },
  isAvailable: { type: Boolean, default: true },
});

export default mongoose.models.Product || mongoose.model('Product', productSchema);