const https = require('https');
const axios = require('axios');

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    if (ctx.method === 'GET' && ctx.url === '/api/fetchPosition') {
      try {
        const response = await axios.get(
          'https://10.10.120.4/hr_pms/hris/public/api/positions',
          { httpsAgent }
        );
        ctx.set('Access-Control-Allow-Origin', '*');
        ctx.body = response.data;
      } catch (err) {
        ctx.status = err.response?.status || 500;
        ctx.body = { error: err.message };
      }
    } else {
      await next();
    }
  };
};
