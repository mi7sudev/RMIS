const axios = require('axios');
const https = require('https');
const postion = require('../src/api/postion/controllers/postion');

module.exports = {
    positionSync: {
        task: async ({ strapi }) => {
            try {
                console.log(`[Cron Test] Running sync → ${new Date().toISOString()}`);

                const response = await axios.get('https://10.10.120.4/hr_pms/hris/public/api/positions', {
                    httpsAgent: new https.Agent({
                        rejectUnauthorized: false, // internal use only
                    }),
                });

                const externalPositions = response.data.data;
                // console.log(externalPositions)

                for (const position of externalPositions) {
                    const existing = await strapi.entityService.findMany('api::postion.postion', {
                        filters: { item_number: position.item_number },
                    });

                    if (existing.length === 0) {
                        await strapi.entityService.create('api::postion.postion', {
                            data: {
                                hrmis_id:position.id,
                                position_title: position.position_title,
                                item_number: position.item_number,
                                position_status: position.position_status,
                                position_level: position.position_level,
                                position_salary_grade: position.position_salary_grade,
                                position_salary_step: position.position_salary_step,
                                position_salary_amount: position.position_salary_amount,
                                csc_eligibility: position.csc_eligibility,
                                csc_eligibility_group: position.csc_eligibility_group,
                                csc_education: position.csc_education,
                                csc_work_experience: position.csc_work_experience,
                                csc_training_requirements: position.csc_training_requirements,
                                preferred_qualification:position.preferred_qualification,
                                competency_requirements:position.competency_requirements
                            },
                        });
                    } else {
                        const existingData = existing[0];

                        const hasChanged = Object.keys(position).some(key => {
                            return position[key] !== existingData[key];
                        });

                        if (hasChanged) {
                            await strapi.entityService.update('api::postion.postion', existingData.id, {
                                data: {
                                    hrmis_id:position.id,
                                    position_title: position.position_title,
                                    item_number: position.item_number,
                                    position_status: position.position_status,
                                    position_level: position.position_level,
                                    position_salary_grade: position.position_salary_grade,
                                    position_salary_step: position.position_salary_step,
                                    position_salary_amount: position.position_salary_amount,
                                    csc_eligibility: position.csc_eligibility,
                                    csc_eligibility_group: position.csc_eligibility_group,
                                    csc_education: position.csc_education,
                                    csc_work_experience: position.csc_work_experience,
                                    csc_training_requirements: position.csc_training_requirements,
                                    preferred_qualification:position.preferred_qualification,
                                    competency_requirements:position.competency_requirements

                                },
                            });
                        }
                    }
                }

                console.log(`[Position Sync] Completed at ${new Date().toISOString()}`);
            } catch (err) {
                console.error('Error syncing positions:', err.message);
            }
        },
        options: {
            rule: '0 0 0 31 10 *', // runs on Oct 31 every year at midnight
          }
    },
};
