'use strict';

/**
 * interviewer service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::interviewer.interviewer');
