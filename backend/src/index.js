'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    try {
      // ========================================
      // 1. Set PUBLIC permissions for courses
      // ========================================
      const publicRole = await strapi.db.query('plugin::users-permissions.role').findOne({
        where: { type: 'public' },
      });

      if (publicRole) {
        const publicActions = ['api::course.course.find', 'api::course.course.findOne'];
        
        for (const action of publicActions) {
          const existingPermission = await strapi.db.query('plugin::users-permissions.permission').findOne({
            where: { action, role: publicRole.id },
          });

          if (existingPermission) {
            await strapi.db.query('plugin::users-permissions.permission').update({
              where: { id: existingPermission.id },
              data: { enabled: true },
            });
            console.log(`✅ Public permission enabled: ${action}`);
          }
        }
      }

      // ========================================
      // 2. Set AUTHENTICATED permissions for upload
      // ========================================
      const authenticatedRole = await strapi.db.query('plugin::users-permissions.role').findOne({
        where: { type: 'authenticated' },
      });

      if (authenticatedRole) {
        // Try different possible upload action names
        const possibleUploadActions = [
          'plugin::upload.content-api.upload',
          'plugin::upload.upload',
          'api::upload.upload',
        ];
        
        let foundPermission = false;
        
        for (const uploadAction of possibleUploadActions) {
          const uploadPermission = await strapi.db.query('plugin::users-permissions.permission').findOne({
            where: { action: uploadAction, role: authenticatedRole.id },
          });

          if (uploadPermission) {
            await strapi.db.query('plugin::users-permissions.permission').update({
              where: { id: uploadPermission.id },
              data: { enabled: true },
            });
            console.log(`✅ Authenticated upload permission enabled: ${uploadAction}`);
            foundPermission = true;
            break;
          }
        }
        
        if (!foundPermission) {
          console.log(`⚠️ Upload permission not found. Available actions for authenticated role:`);
          // List all permissions for authenticated role to debug
          const allPermissions = await strapi.db.query('plugin::users-permissions.permission').findMany({
            where: { role: authenticatedRole.id },
            limit: 100,
          });
          const uploadRelated = allPermissions.filter(p => p.action.includes('upload'));
          console.log(uploadRelated.map(p => p.action));
        }
      }
    } catch (error) {
      console.error('❌ Error setting permissions:', error.message);
    }
  },
};
