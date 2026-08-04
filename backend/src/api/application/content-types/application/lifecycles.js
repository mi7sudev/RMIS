module.exports = {
  async beforeCreate(event) {
    const { params } = event;
    const applicantRelation = params.data.applicant;
    const applicantId = applicantRelation?.connect?.[0]?.id;

    if (applicantId) {
      // Fetch applicant and populate relations including media in the attachment form
      const applicant = await strapi.db.query('api::applicant.applicant').findOne({
        where: { id: applicantId },
        populate: {
          profile_picture: true,
          applicant_work_experiences: true,
          applicant_trainings: true,
          applicant_awards: true,
          applicant_eligibilities: {
            populate: ['specific_eligibilities']
          },
          applicant_educations: true,
          applicant_attachedment_form: {
            populate: ['attachment'] // adjust to the actual media fields in applicant-form
          },
          eligibility_attachment: true,
          education_attachment: true,
          work_experience_attachment : true,
          training_attachment: true,
          award_attachment : true,
          merged_pdf: true
        }
      });

      if (applicant) {
        const schema = strapi.getModel('api::applicant.applicant');
        const sanitizedApplicant = await strapi.contentAPI.sanitize.output(applicant, schema);
        /** @type {any} */
        const safe = sanitizedApplicant;
        console.log("applicant", applicant)

        // ✅ snapshot_profile with field names exactly as in schema
        params.data.snapshot_profile = {
          documentId: safe.documentId,
          employee_number: safe.employee_number,
          first_name: safe.first_name,
          middle_name: safe.middle_name,
          last_name: safe.last_name,
          extension_name: safe.extension_name,
          nickname: safe.nickname,
          email_address: safe.email_address,
          mobile_number: safe.mobile_number,
          contact_number: safe.contact_number,
          telephone_number: safe.telephone_number,
          publication: safe.publication,
          birth_date: safe.birth_date,
          birth_place: safe.birth_place,
          gender: safe.gender,
          civil_status: safe.civil_status,
          citizenship: safe.citizenship,
          religion: safe.religion,
          naturalized: safe.naturalized,
          height: safe.height,
          weight: safe.weight,
          blood_type: safe.blood_type,
          pagibig: safe.pagibig,
          gsis: safe.gsis,
          philhealth: safe.philhealth,
          tin: safe.tin,
          sss: safe.sss,
          govt_issued_id: safe.govt_issued_id,
          govt_id_issued_number: safe.govt_id_issued_number,
          govt_id_issued_place: safe.govt_id_issued_place,
          govt_id_date_issued: safe.govt_id_date_issued,
          govt_id_valid_until: safe.govt_id_valid_until,
          house_number: safe.house_number,
          street: safe.street,
          subdivision: safe.subdivision,
          barangay: safe.barangay,
          city: safe.city,
          province: safe.province,
          country: safe.country,
          zip_code: safe.zip_code,
          permanent_house_number: safe.permanent_house_number,
          permanent_street: safe.permanent_street,
          permanent_subdivision: safe.permanent_subdivision,
          permanent_barangay: safe.permanent_barangay,
          permanent_city: safe.permanent_city,
          permanent_province: safe.permanent_province,
          permanent_country: safe.permanent_country,
          permanent_telephone_number: safe.permanent_telephone_number,
          permanent_zip_code: safe.permanent_zip_code,
          image_path: safe.image_path,
          application_letter_path: safe.application_letter_path,
          pds_path: safe.pds_path,
          employment_certificate_path: safe.employment_certificate_path,
          tor_path: safe.tor_path,
          coe_path: safe.coe_path,
          training_certificate_path: safe.training_certificate_path,
          info_sheet_path: safe.info_sheet_path,
          curriculum_vitae_path: safe.curriculum_vitae_path,
          performance_path: safe.performance_path,
          wexp_path: safe.wexp_path,
          pending_cases: safe.pending_cases,
          specify_referral: safe.specify_referral,
          remarks: safe.remarks,
          qualified: safe.qualified,
          employee_id: safe.employee_id,
          status_of_eployment: safe.status_of_eployment,
          submitted_date: safe.submitted_date,
          institution: safe.institution,
          application_status: safe.application_status,
          place_of_birth: safe.place_of_birth,
          isPWD: safe.isPWD,
          is_government: safe.is_government,
          respondent_to: safe.respondent_to,
          present_address: safe.present_address,
          ethnicity: safe.ethnicity,
          character_reference: safe.character_reference,
          contact_number_secondary: safe.contact_number_secondary,
          admin_case: safe.admin_case,
          admin_case_details: safe.admin_case_details,
          crime_charge: safe.crime_charge,
          crime_date: safe.crime_date,
          crime_case_status: safe.crime_case_status,
          is_fillouted: safe.is_fillouted,
          profile_picture: safe.profile_picture,
          education_attachment: safe.education_attachment,
          eligibility_attachment: safe.eligibility_attachment,
          work_experience_attachment: safe.work_experience_attachment,
          training_attachment: safe.training_attachment,
          award_attachment: safe.award_attachment,
          merged_pdf: safe.merged_pdf
        };
        

        // other snapshots
        params.data.snapshot_experiences = safe.applicant_work_experiences ?? [];
        params.data.snapshot_trainings = safe.applicant_trainings ?? [];
        params.data.snapshot_awards = safe.applicant_awards ?? [];
        params.data.snapshot_eligibilities = safe.applicant_eligibilities ?? [];
        params.data.snapshot_educations = safe.applicant_educations ?? [];
        params.data.snapshot_attachment = safe.applicant_attachedment_form ?? [];
      }
    }

    if (!params.data.date_applied) {
      params.data.date_applied = new Date();
    }
  },
};
