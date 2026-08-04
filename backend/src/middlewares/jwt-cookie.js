// path: src/middlewares/jwt-cookie.js
module.exports = (config, { strapi }) => {
  return async (ctx, next) => {
    const token = ctx.cookies.get('jwtToken'); // Match the actual cookie name from login
    if (!token) {
      return ctx.unauthorized('No JWT cookie found');
    }

    try {
      const decoded = await strapi.plugins['users-permissions'].services.jwt.verify(token);
      ctx.state.user = await strapi.db.query('plugin::users-permissions.user').findOne({
        where: { id: decoded.id },
      });
      await next();
    } catch (err) {
      return ctx.unauthorized('Invalid or expired token');
    }
  };
};
