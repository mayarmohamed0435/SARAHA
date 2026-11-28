const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


exports.register = async (req, res) => {
  try {
    const { name, username, email, password } = req.body;

    if (!name || !username || !email || !password) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters'
      });
    }

    const validUsername = /^[a-zA-Z0-9_]{3,30}$/;

    if (!validUsername.test(username)) {
      return res.status(400).json({
        message: 'Username must be 3-30 characters and contain only letters, numbers or underscores'
      });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanUsername = username.trim();

    const [exists] = await db.query(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [cleanEmail, cleanUsername]
    );

    if (exists.length > 0) {
      return res.status(400).json({
        message: 'Email or username already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      `INSERT INTO users (name, username, email, password)
       VALUES (?, ?, ?, ?)`,
      [name.trim(), cleanUsername, cleanEmail, hashedPassword]
    );

    res.status(201).json({
      message: 'Account created successfully',
      userId: result.insertId,
      username: cleanUsername
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Server error'
    });
  }
};


exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const [users] = await db.query(
      'SELECT * FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (users.length === 0) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

    const user = users[0];

    const match = await bcrypt.compare(
      password,
      user.password
    );

    if (!match) {
      return res.status(400).json({
        message: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { id: user.id },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        username: user.username
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: 'Server error'
    });
  }
};