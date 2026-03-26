// export mongodb url
require('dotenv').config();

const MONGO_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/swiftcart";

module.exports = MONGO_URI;
