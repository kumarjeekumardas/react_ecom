const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const cors = require('cors');
const nodemailer = require('nodemailer');
const Razorpay = require('razorpay');

const app = express();
const PORT = 5000;

// Email configuration (using Gmail SMTP - replace with your credentials)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'daskumarjee9@gmail.com', // Replace with your Gmail
    pass: process.env.GMAIL_APP_PASSWORD || 'sgbt kiza nput srbl' // Use Gmail App Password
  }
});

// Razorpay configuration
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_S1MHDGfW31kYVt', // Replace with your Razorpay key
  key_secret: process.env.RAZORPAY_KEY_SECRET || '2zz7j2LPqyFDaHG1r6uTOZn3' // Replace with your Razorpay secret
});

// Middleware
app.use(cors({
  origin: true, // Allow all origins
  credentials: true
}));
app.use(express.json());

// Database setup
const db = new sqlite3.Database('./users.db', sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to SQLite database.');
    // Enable WAL mode for better concurrency
    db.run('PRAGMA journal_mode = WAL', (err) => {
      if (err) {
        console.error('Error setting journal mode:', err.message);
      } else {
        console.log('Journal mode set to WAL');
      }
    });

    // Create users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating users table:', err.message);
      } else {
        console.log('Users table created or already exists.');
        // Add is_admin column if not exists
        db.run('ALTER TABLE users ADD COLUMN is_admin INTEGER DEFAULT 0', (err) => {
          if (err && !err.message.includes('duplicate column name')) {
            console.error('Error adding is_admin column:', err.message);
          }
        });
      }
    });

    // Create otps table
    db.run(`CREATE TABLE IF NOT EXISTS otps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      otp TEXT NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating otps table:', err.message);
      } else {
        console.log('Otps table created or already exists.');
      }
    });

    // Create products table
    db.run(`CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price TEXT NOT NULL,
      img TEXT,
      description TEXT,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) {
        console.error('Error creating products table:', err.message);
      } else {
        console.log('Products table created or already exists.');
      }
    });

    // Create orders table
    db.run(`CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      razorpay_order_id TEXT NOT NULL,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      amount INTEGER NOT NULL,
      currency TEXT DEFAULT 'INR',
      shipping_info TEXT,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id)
    )`, (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
      } else {
        console.log('Users table created or already exists.');
        // Check table structure
        db.all("PRAGMA table_info(users)", (err, rows) => {
          if (err) {
            console.error('Error getting table info:', err.message);
          } else {
            console.log('Table structure:', rows);
          }
        });
      }
    });
  }
});

// Registration endpoint - sends OTP
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  console.log('Registration attempt:', { name, email, password: '***' });

  if (!name || !email || !password) {
    console.log('Missing fields');
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check if user already exists
    db.get('SELECT id FROM users WHERE email = ?', [email], (err, user) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (user) {
        return res.status(400).json({ error: 'Email already exists' });
      }

      // Generate 6-digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Store OTP
      db.run('INSERT INTO otps (email, otp, expires_at) VALUES (?, ?, ?)',
        [email, otp, expiresAt.toISOString()],
        function(err) {
          if (err) {
            console.error('Error storing OTP:', err);
            return res.status(500).json({ error: 'Failed to send OTP' });
          }

          // Send OTP email
          const mailOptions = {
            from: '"MyApp Team" <noreply@myapp.com>',
            to: email,
            subject: 'Your OTP for MyApp Registration',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                  <h1 style="color: white; margin: 0; font-size: 28px;">Verify Your Email</h1>
                  <p style="color: white; margin: 10px 0 0 0; opacity: 0.9;">Enter the OTP to complete registration</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                  <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
                  <p style="color: #666; line-height: 1.6;">Thank you for registering with MyApp. Please enter the following OTP to verify your email address:</p>
                  <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea; text-align: center;">
                    <h1 style="margin: 0; color: #333; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
                  </div>
                  <p style="color: #666; font-size: 14px;">This OTP will expire in 10 minutes. If you didn't request this, please ignore this email.</p>
                  <p style="color: #666; font-size: 14px; border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                    If you have any questions, feel free to contact our support team.<br>
                    <strong>Welcome to MyApp! 🚀</strong>
                  </p>
                </div>
              </div>
            `
          };

          transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
              console.error('Error sending OTP email:', error);
              return res.status(500).json({ error: 'Failed to send OTP email' });
            } else {
              console.log('OTP email sent successfully!');
              res.status(200).json({ message: 'OTP sent to your email', email });
            }
          });
        }
      );
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// Verify OTP and create account
app.post('/api/verify-otp', async (req, res) => {
  const { email, otp, name, password } = req.body;

  if (!email || !otp || !name || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    // Check OTP
    db.get('SELECT * FROM otps WHERE email = ? AND otp = ? AND expires_at > datetime("now")',
      [email, otp], async (err, otpRecord) => {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Database error' });
      }

      if (!otpRecord) {
        return res.status(400).json({ error: 'Invalid or expired OTP' });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
        [name, email, hashedPassword],
        function(err) {
          if (err) {
            console.error('Database insert error:', err.message);
            if (err.message.includes('UNIQUE constraint failed')) {
              return res.status(400).json({ error: 'Email already exists' });
            }
            return res.status(500).json({ error: 'Database error: ' + err.message });
          }

          // Delete OTP
          db.run('DELETE FROM otps WHERE email = ?', [email], (err) => {
            if (err) {
              console.error('Error deleting OTP:', err);
            }
          });

          // Send welcome email
          const mailOptions = {
            from: '"MyApp Team" <noreply@myapp.com>',
            to: email,
            subject: 'Welcome to MyApp! 🎉',
            html: `
              <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
                <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
                  <h1 style="color: white; margin: 0; font-size: 28px;">Welcome to MyApp!</h1>
                  <p style="color: white; margin: 10px 0 0 0; opacity: 0.9;">Your account has been created successfully</p>
                </div>
                <div style="background: white; padding: 30px; border-radius: 0 0 10px 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1);">
                  <h2 style="color: #333; margin-top: 0;">Hello ${name}!</h2>
                  <p style="color: #666; line-height: 1.6;">Thank you for registering with MyApp. Your account has been successfully created and you can now log in with your credentials.</p>
                  <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #667eea;">
                    <h3 style="margin-top: 0; color: #333;">Account Details:</h3>
                    <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
                    <p style="margin: 5px 0;"><strong>Registration Date:</strong> ${new Date().toLocaleDateString()}</p>
                  </div>
                  <div style="text-align: center; margin: 30px 0;">
                    <a href="http://localhost:5174/login" style="background: #1a73e8; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Login to Your Account</a>
                  </div>
                  <p style="color: #666; font-size: 14px; border-top: 1px solid #eee; padding-top: 20px; margin-top: 30px;">
                    If you have any questions, feel free to contact our support team.<br>
                    <strong>Happy exploring! 🚀</strong>
                  </p>
                </div>
              </div>
            `
          };

          transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
              console.error('Error sending welcome email:', error);
            } else {
              console.log('Welcome email sent successfully!');
            }
          });

          res.status(201).json({ message: 'Account created successfully', userId: this.lastID });
        }
      );
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// Admin login endpoint
app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // Simple admin check - in production, use proper admin authentication
  if (email === 'admin@example.com' && password === 'admin123') {
    return res.json({
      message: 'Admin login successful',
      admin: { id: 1, name: 'Admin', email: 'admin@example.com' }
    });
  }

  db.get('SELECT * FROM users WHERE email = ? AND is_admin = 1', [email], async (err, user) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid admin credentials' });
    }

    // Return admin data (excluding password)
    const { password: _, ...adminWithoutPassword } = user;
    res.json({ message: 'Admin login successful', admin: adminWithoutPassword });
  });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  db.serialize(() => {
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      // Return user data (excluding password)
      const { password: _, ...userWithoutPassword } = user;
      res.json({ message: 'Login successful', user: userWithoutPassword });
    });
  });
});

// Cart endpoints
app.post('/api/cart/add', (req, res) => {
  const { userId, productId, quantity = 1 } = req.body;

  if (!userId || !productId) {
    return res.status(400).json({ error: 'User ID and Product ID are required' });
  }

  // Check if cart table exists, create if not
  db.run(`CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, product_id)
  )`, (err) => {
    if (err) {
      console.error('Error creating cart table:', err.message);
      return res.status(500).json({ error: 'Database error' });
    }

    // Add or update item in cart
    db.run(`
      INSERT INTO cart (user_id, product_id, quantity)
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, product_id) DO UPDATE SET
        quantity = quantity + excluded.quantity
    `, [userId, productId, quantity], function(err) {
      if (err) {
        console.error('Error adding to cart:', err.message);
        return res.status(500).json({ error: 'Failed to add item to cart' });
      }
      res.json({ message: 'Item added to cart', cartId: this.lastID });
    });
  });
});

app.get('/api/cart/:userId', (req, res) => {
  const { userId } = req.params;

  db.all(`
    SELECT c.*, p.name, p.price, p.img
    FROM cart c
    JOIN products p ON c.product_id = p.id
    WHERE c.user_id = ?
  `, [userId], (err, rows) => {
    if (err) {
      console.error('Error fetching cart:', err.message);
      return res.status(500).json({ error: 'Failed to fetch cart' });
    }
    res.json({ cart: rows });
  });
});

app.delete('/api/cart/:userId/:productId', (req, res) => {
  const { userId, productId } = req.params;

  db.run('DELETE FROM cart WHERE user_id = ? AND product_id = ?',
    [userId, productId], function(err) {
    if (err) {
      console.error('Error removing from cart:', err.message);
      return res.status(500).json({ error: 'Failed to remove item from cart' });
    }
    res.json({ message: 'Item removed from cart' });
  });
});

// Admin: Get all products
app.get('/api/admin/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      console.error('Error fetching products:', err.message);
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json({ products: rows });
  });
});

// Admin: Add product
app.post('/api/admin/products', (req, res) => {
  const { name, price, img, description, stock } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: 'Name and price are required' });
  }

  db.run('INSERT INTO products (name, price, img, description, stock) VALUES (?, ?, ?, ?, ?)',
    [name, price, img || '', description || '', stock || 0],
    function(err) {
      if (err) {
        console.error('Error adding product:', err.message);
        return res.status(500).json({ error: 'Failed to add product' });
      }
      res.status(201).json({ message: 'Product added successfully', productId: this.lastID });
    });
});

// Admin: Update product
app.put('/api/admin/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, img, description, stock } = req.body;

  db.run('UPDATE products SET name = ?, price = ?, img = ?, description = ?, stock = ? WHERE id = ?',
    [name, price, img, description, stock, id],
    function(err) {
      if (err) {
        console.error('Error updating product:', err.message);
        return res.status(500).json({ error: 'Failed to update product' });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Product not found' });
      }
      res.json({ message: 'Product updated successfully' });
    });
});

// Admin: Delete product
app.delete('/api/admin/products/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM products WHERE id = ?', [id], function(err) {
    if (err) {
      console.error('Error deleting product:', err.message);
      return res.status(500).json({ error: 'Failed to delete product' });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json({ message: 'Product deleted successfully' });
  });
});

// Public: Get all products
app.get('/api/products', (req, res) => {
  db.all('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) {
      console.error('Error fetching products:', err.message);
      return res.status(500).json({ error: 'Failed to fetch products' });
    }
    res.json({ products: rows });
  });
});

// Products endpoint (for stock checking)
app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM products WHERE id = ?', [id], (err, product) => {
    if (err) {
      console.error('Error fetching product:', err.message);
      return res.status(500).json({ error: 'Failed to fetch product' });
    }
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  });
});

// Create Razorpay order
app.post('/api/create-order', (req, res) => {
  const { amount, currency = 'INR', userId, shippingInfo } = req.body;

  if (!amount || !userId) {
    return res.status(400).json({ error: 'Amount and userId are required' });
  }

  const options = {
    amount: amount, // Amount in paisa
    currency: currency,
    receipt: `receipt_${Date.now()}`,
  };

  razorpayInstance.orders.create(options, (err, order) => {
    if (err) {
      console.error('Razorpay order creation error:', err);
      return res.status(500).json({ error: 'Failed to create order' });
    }

    // Store order in database
    db.run('INSERT INTO orders (user_id, razorpay_order_id, amount, currency, shipping_info, status) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, order.id, amount, currency, JSON.stringify(shippingInfo), 'pending'],
      function(err) {
        if (err) {
          console.error('Error storing order:', err);
          return res.status(500).json({ error: 'Failed to store order' });
        }

        res.json({
          id: order.id,
          amount: order.amount,
          currency: order.currency,
          orderId: this.lastID
        });
      });
  });
});

// Verify payment
app.post('/api/verify-payment', (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;

  // Verify signature
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', razorpayInstance.key_secret)
    .update(razorpay_order_id + '|' + razorpay_payment_id)
    .digest('hex');

  if (expectedSignature !== razorpay_signature) {
    return res.status(400).json({ error: 'Invalid signature' });
  }

  // Update order status
  db.run('UPDATE orders SET status = ?, razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ?',
    ['paid', razorpay_payment_id, razorpay_signature, orderId],
    function(err) {
      if (err) {
        console.error('Error updating order:', err);
        return res.status(500).json({ error: 'Failed to update order' });
      }

      res.json({ message: 'Payment verified successfully' });
    });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Email service configured with Gmail SMTP');
});