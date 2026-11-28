require('dotenv').config();
const express = require('express');

const app = express();
app.use(express.json());

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));

app.listen(process.env.PORT, () => {
  console.log('Server running on port ' + process.env.PORT);
});