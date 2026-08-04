'use strict';

const { sanitize } = require('@strapi/utils');

module.exports = ({ strapi }) => {
  // Add new routes to users-permissions
  strapi.plugin('users-permissions').routes['content-api'].routes.push(
    {
      method: 'POST',
      path: '/auth/test',
      handler: 'auth.test',
      config: { auth: false },
    },
    {
      method: 'POST',
      path: '/auth/logout',
      handler: 'auth.logout',
      config: { auth: false },
    }
  );

  // Add new controllers
  strapi.plugin('users-permissions').controllers.auth.test = async (ctx) => {
    ctx.send({ message: 'Auth test working!' });
  };

  strapi.plugin('users-permissions').controllers.auth.logout = async (ctx) => {
    ctx.cookies.set('token', null, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      path: '/',
    });
    ctx.send({ message: 'Logged out successfully' });
  };

  // Override default callback
  const defaultCallback = strapi.plugin('users-permissions').controllers.auth.callback;
  strapi.plugin('users-permissions').controllers.auth.callback = async (ctx) => {
    const { data, error } = await defaultCallback(ctx);

    if (error) {
      return ctx.badRequest(null, error);
    }

    const jwt = data.jwt;
    const user = data.user;

    ctx.cookies.set('token', jwt, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60 * 24,
      path: '/',
    });

    return {
      user: await sanitize.contentAPI.output(
        user,
        strapi.getModel('plugin::users-permissions.user')
      ),
    };
  };
};
