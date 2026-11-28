const db = require('../config/db');

exports.sendMessage = async (req, res) => {
  try {
    const { receiver_id, message } = req.body;

    if (!receiver_id || !message) {
      return res.status(400).json({
        message: 'All fields are required'
      });
    }

    await db.query(
      'INSERT INTO messages (receiver_id, message) VALUES (?, ?)',
      [receiver_id, message]
    );

    res.status(201).json({
      message: 'Message sent successfully'
    });

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const [messages] = await db.query(
      'SELECT id, message, created_at FROM messages WHERE receiver_id = ? ORDER BY created_at DESC',
      [req.userId]
    );

    res.json(messages);

  } catch (err) {
    res.status(500).json({
      error: err.message
    });
  }
};