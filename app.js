const express = require('express');
const bodyParser = require('body-parser');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

// Import Product model
const Product = require('./models/product-model');

// MongoDB connection
mongoose.connect(process.env.DB_URL, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.log(err));

// Routes
app.get('/', async (req, res) => {
  const products = await Product.find();
  res.render('index', {
    products,
    message: req.query.message
  });
});



app.get('/add', (req, res) => {
    res.render('add');
});

app.post('/add', async (req, res) => {
  const { name, price, description } = req.body;

  await Product.create({
    name,
    price,
    description
  });

  res.redirect('/?message=Product added successfully');
});


app.get('/edit/:id', async (req, res) => {
  const product = await Product.findById(req.params.id);
  res.render('edit', { product });
});

app.post('/edit/:id', async (req, res) => {
  const { name, price, description } = req.body;

  await Product.findByIdAndUpdate(req.params.id, {
    name,
    price,
    description
  });

  res.redirect('/?message=Product updated successfully');
});


app.get('/delete/:id', async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.redirect('/?message=Product deleted successfully');
});


// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
