const express = require('express');
const cors = require('cors');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const pool = require('./database');

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));

app.use(session({
  secret: process.env.SESSION_SECRET || 'change_this_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000
  }
}));

async function initializeDatabase() {
  const createUserQuery = `INSERT IGNORE INTO Users (Username, PasswordHash) VALUES (?, ?)`;
  const defaultPassword = await bcrypt.hash('Admin@123', 10);
  await pool.execute(createUserQuery, ['admin', defaultPassword]);
}

function ensureAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  }
  res.status(401).json({ message: 'Unauthorized' });
}

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password required' });
  }

  const [rows] = await pool.execute('SELECT * FROM Users WHERE Username = ?', [username]);
  if (!rows.length) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const user = rows[0];
  const isValid = await bcrypt.compare(password, user.PasswordHash);
  if (!isValid) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  req.session.user = { id: user.UserID, username: user.Username };
  res.json({ username: user.Username });
});

app.post('/api/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: 'Logout failed' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

app.get('/api/session', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ user: req.session.user });
  }
  res.status(401).json({ message: 'No active session' });
});

app.post('/api/products', ensureAuthenticated, async (req, res) => {
  const { ProductName, Category, Quantity, UnitPrice } = req.body;
  if (!ProductName || !Category || Quantity == null || UnitPrice == null) {
    return res.status(400).json({ message: 'All product fields are required' });
  }

  const totalPrice = Number(Quantity) * Number(UnitPrice);
  const [result] = await pool.execute(
    'INSERT INTO Product (ProductName, Category, Quantity, UnitPrice, TotalPrice) VALUES (?, ?, ?, ?, ?)',
    [ProductName, Category, Quantity, UnitPrice, totalPrice]
  );

  const productId = result.insertId;
  await pool.execute(
    'INSERT INTO StockStatus (ProductID, AvailableQuantity, SoldQuantity, RemainingQuantity) VALUES (?, ?, 0, ?)',
    [productId, Quantity, Quantity]
  );

  res.json({ message: 'Product added', ProductID: productId });
});

app.get('/api/products', ensureAuthenticated, async (req, res) => {
  const [rows] = await pool.execute('SELECT * FROM Product ORDER BY ProductID DESC');
  res.json(rows);
});

app.post('/api/sales', ensureAuthenticated, async (req, res) => {
  const { ProductID, SoldQuantity, SoldUnitPrice, SalesDate } = req.body;
  if (!ProductID || SoldQuantity == null || SoldUnitPrice == null || !SalesDate) {
    return res.status(400).json({ message: 'All sales fields are required' });
  }

  const [productRows] = await pool.execute('SELECT * FROM Product WHERE ProductID = ?', [ProductID]);
  if (!productRows.length) {
    return res.status(400).json({ message: 'Product not found' });
  }

  const product = productRows[0];
  const soldTotalPrice = Number(SoldQuantity) * Number(SoldUnitPrice);
  const remainingQuantity = Number(product.Quantity) - Number(SoldQuantity);
  if (remainingQuantity < 0) {
    return res.status(400).json({ message: 'Sold quantity cannot exceed available stock' });
  }

  await pool.execute(
    'INSERT INTO Sales (ProductID, SoldQuantity, SoldUnitPrice, SoldTotalPrice, SalesDate) VALUES (?, ?, ?, ?, ?)',
    [ProductID, SoldQuantity, SoldUnitPrice, soldTotalPrice, SalesDate]
  );

  const updatedAvailable = remainingQuantity;
  await pool.execute(
    'UPDATE Product SET Quantity = ?, TotalPrice = ? WHERE ProductID = ?',
    [updatedAvailable, updatedAvailable * Number(product.UnitPrice), ProductID]
  );

  const [stockRows] = await pool.execute('SELECT SoldQuantity FROM StockStatus WHERE ProductID = ?', [ProductID]);
  if (stockRows.length) {
    const newSoldQuantity = stockRows[0].SoldQuantity + Number(SoldQuantity);
    await pool.execute(
      'UPDATE StockStatus SET AvailableQuantity = ?, SoldQuantity = ?, RemainingQuantity = ? WHERE ProductID = ?',
      [updatedAvailable, newSoldQuantity, updatedAvailable, ProductID]
    );
  } else {
    await pool.execute(
      'INSERT INTO StockStatus (ProductID, AvailableQuantity, SoldQuantity, RemainingQuantity) VALUES (?, ?, ?, ?)',
      [ProductID, updatedAvailable, SoldQuantity, updatedAvailable]
    );
  }

  res.json({ message: 'Sale recorded' });
});

app.get('/api/sales', ensureAuthenticated, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT Sales.*, Product.ProductName FROM Sales JOIN Product ON Sales.ProductID = Product.ProductID ORDER BY SalesDate DESC'
  );
  res.json(rows);
});

app.post('/api/stock', ensureAuthenticated, async (req, res) => {
  const { ProductID, AvailableQuantity, SoldQuantity, RemainingQuantity } = req.body;
  if (!ProductID || AvailableQuantity == null || SoldQuantity == null || RemainingQuantity == null) {
    return res.status(400).json({ message: 'All stock fields are required' });
  }

  const [rows] = await pool.execute('SELECT * FROM StockStatus WHERE ProductID = ?', [ProductID]);
  if (rows.length) {
    await pool.execute(
      'UPDATE StockStatus SET AvailableQuantity = ?, SoldQuantity = ?, RemainingQuantity = ? WHERE ProductID = ?',
      [AvailableQuantity, SoldQuantity, RemainingQuantity, ProductID]
    );
    return res.json({ message: 'Stock status updated' });
  }

  await pool.execute(
    'INSERT INTO StockStatus (ProductID, AvailableQuantity, SoldQuantity, RemainingQuantity) VALUES (?, ?, ?, ?)',
    [ProductID, AvailableQuantity, SoldQuantity, RemainingQuantity]
  );
  res.json({ message: 'Stock status inserted' });
});

app.get('/api/stock', ensureAuthenticated, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT StockStatus.*, Product.ProductName, Product.Quantity AS StoredQuantity FROM StockStatus JOIN Product ON StockStatus.ProductID = Product.ProductID ORDER BY StockStatusID DESC'
  );
  res.json(rows);
});

app.get('/api/reports/sales', ensureAuthenticated, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT SalesDate, Product.ProductName, SoldQuantity, SoldTotalPrice FROM Sales JOIN Product ON Sales.ProductID = Product.ProductID ORDER BY SalesDate DESC'
  );
  res.json(rows);
});

app.get('/api/reports/stock', ensureAuthenticated, async (req, res) => {
  const [rows] = await pool.execute(
    'SELECT Product.ProductName, Product.Quantity AS StoredQuantity, StockStatus.SoldQuantity, StockStatus.RemainingQuantity FROM StockStatus JOIN Product ON StockStatus.ProductID = Product.ProductID ORDER BY Product.ProductName'
  );
  res.json(rows);
});

app.listen(port, async () => {
  await initializeDatabase();
  console.log(`Backend running on http://localhost:${port}`);
});
