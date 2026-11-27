const mongoose = require('mongoose');
const itemSchema = new mongoose.Schema({
  type: { type: String, enum: ['lost', 'found'], required: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, maxlength: 1500 },
  category: { type: String, required: true, enum: ['Electronics','ID Cards','Wallets','Keys','Bags','Books','Clothing','Accessories','Other'] },
  location: { type: String, required: true, trim: true, maxlength: 120 },
  date: { type: Date, required: true },
  imageUrl: { type: String, default: '' },
  status: { type: String, enum: ['open','claimed','returned','closed'], default: 'open' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });
itemSchema.index({ title: 'text', description: 'text', location: 'text' });
module.exports = mongoose.model('Item', itemSchema);
