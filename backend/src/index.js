require('dotenv').config();
const app = require('./app');

if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () => {
    console.log(`BMS backend running on http://localhost:${PORT}`);
  });
}

module.exports = app;
