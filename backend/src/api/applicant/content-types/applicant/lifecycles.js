const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);
const { PDFDocument } = require('pdf-lib');
const mime = require('mime-types');

async function compressPdfWithGhostscript(inputPath, outputPath) {
  const gsCommand =
    process.platform === 'win32'
      ? 'C:\\Program Files\\gs\\gs10.06.0\\bin\\gswin64c.exe'
      : 'gs';
  const args = [
    '-sDEVICE=pdfwrite',
    '-dCompatibilityLevel=1.4',
    '-dPDFSETTINGS=/ebook',
    '-dNOPAUSE',
    '-dQUIET',
    '-dBATCH',
    `-sOutputFile=${outputPath}`,
    inputPath
  ];
  try {
    await execFileAsync(gsCommand, args);
  } catch (err) {
    console.warn('Ghostscript failed, fallback copy:', err.message);
    fs.copyFileSync(inputPath, outputPath);
  }
}

async function mergeAndCompressPDFs(applicantId, last_name, data) {
  const uploadDir = path.join(strapi.dirs.static.public, 'uploads');
  const pdfUrls = [
    data.award_attachment?.url,
    data.training_attachment?.url,
    data.work_experience_attachment?.url,
    data.education_attachment?.url,
    data.eligibility_attachment?.url
  ].filter(Boolean);

  if (!pdfUrls.length) return null;

  const mergedPdf = await PDFDocument.create();

  for (const url of pdfUrls) {
    const filePath = path.join(uploadDir, path.basename(url));
    const buffer = fs.readFileSync(filePath);
    const pdf = await PDFDocument.load(buffer);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(p => mergedPdf.addPage(p));
  }

  const tmpMergedPath = path.join(uploadDir, `${applicantId}-merged-temp.pdf`);
  await fs.promises.writeFile(tmpMergedPath, await mergedPdf.save());

  const finalMergedPath = path.join(uploadDir, `${applicantId}-merged.pdf`);
  await compressPdfWithGhostscript(tmpMergedPath, finalMergedPath);
  await fs.promises.unlink(tmpMergedPath);

  const stats = fs.statSync(finalMergedPath);
  const fileName = `merged-${last_name}-${applicantId}.pdf`;
  const fileMime = mime.lookup(finalMergedPath) || 'application/pdf';
  const fileBuffer = fs.readFileSync(finalMergedPath);
  console.log("fileBuffer", fileBuffer)

  const uploaded = await strapi.plugins.upload.services.upload.upload({
    data: {
      fileInfo: {
        name: fileName,                   // must end with `.pdf`
        caption: 'Merged applicant attachments',
        alternativeText: 'Merged PDF',
        mime: fileMime                     // explicitly set mime
      }
    },
    files: {
      buffer: fileBuffer,               // path to file
      filepath: finalMergedPath,
      originalFilename: fileName,
      mimetype: fileMime,
      size: stats.size
    }
  });

  await fs.promises.unlink(finalMergedPath);

  return uploaded?.[0]?.id || null;
}

module.exports = {
  async afterCreate(event) {
    const { result } = event;
    const applicantId = result.documentId;
    const applicantLastName = result.last_name

    // Prevent double merge
    if (result.merged_pdf) return;

    const attachmentFields = [
      'award_attachment', 'training_attachment',
      'work_experience_attachment', 'education_attachment',
      'eligibility_attachment'
    ];

    const hasAttachments = attachmentFields.some(field => result[field]);
    if (!hasAttachments) return;

    const uploadedFileId = await mergeAndCompressPDFs(applicantId, applicantLastName, result);
    if (uploadedFileId) {
    console.log("after create..............................")
      await strapi.db.query('api::applicant.applicant').update({
        where: { id: result.id },
        data: { merged_pdf: uploadedFileId },
      });
    }
  },

  async beforeUpdate(event) {
    const { where, data } = event.params;

    const attachmentFields = ['award_attachment', 'training_attachment', 'work_experience_attachment', 'education_attachment', 'eligibility_attachment'];
    const previousApplicant = await strapi.db.query('api::applicant.applicant').findOne({
      where,
      populate: attachmentFields.reduce((acc, f) => {
        acc[f] = true;
        return acc;
      }, {})
    });

    event.state = { previousApplicant }; // save old for afterUpdate
  },

  async afterUpdate(event) {
    const { state, result } = event;
    const previousApplicant = state.previousApplicant;

    const applicantId = result.documentId;
    const applicantLastName = result.last_name;

    const attachmentFields = [
      'award_attachment',
      'training_attachment',
      'work_experience_attachment',
      'education_attachment',
      'eligibility_attachment'
    ];

    // ✅ Re-fetch updated applicant with full relations
    const updatedApplicant = await strapi.db.query('api::applicant.applicant').findOne({
      where: { id: result.id },
      populate: attachmentFields.reduce((acc, f) => {
        acc[f] = true;
        return acc;
      }, {
        merged_pdf: true,
      })
    });

    let mustMerge = false;

    for (const field of attachmentFields) {
      const oldVal = previousApplicant?.[field];
      const newVal = updatedApplicant?.[field];

      const oldIds = Array.isArray(oldVal)
        ? oldVal.map(v => v?.id)
        : oldVal?.id
          ? [oldVal.id]
          : [];

      const newIds = Array.isArray(newVal)
        ? newVal.map(v => v?.id)
        : newVal?.id
          ? [newVal.id]
          : [];

      if (oldIds.length !== newIds.length || newIds.some(id => !oldIds.includes(id))) {
        mustMerge = true;
        break;
      }
    }

    if (mustMerge) {
      const oldMerged = updatedApplicant.merged_pdf;

      const uploadedFileId = await mergeAndCompressPDFs(applicantId, applicantLastName, updatedApplicant);
      if (uploadedFileId) {
        await strapi.db.query('api::applicant.applicant').update({
          where: { id: result.id },
          data: { merged_pdf: uploadedFileId },
        });
      }

      if (oldMerged) {
        await strapi.plugins.upload.services.upload.remove(oldMerged);
        strapi.log.info(`🗑️ Old merged PDF ${oldMerged.id} deleted`);
      }
    }

    // ✅ re-fetch with full relations populated
    const fullApplicant = await strapi.db.query('api::applicant.applicant').findOne({
      where: { documentId: applicantId },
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
        work_experience_attachment: true,
        training_attachment: true,
        award_attachment: true,
        merged_pdf: true
      }
    });
    // console.log("fullApplicant", fullApplicant)
    // find all active applications of this applicant
    const applications = await strapi.db.query('api::application.application').findMany({
      where: {
        applicant: {
          documentId: applicantId
        }
      },
      populate: ['applicant', 'job']
    });
    //   console.log("applications", applications)

    for (const app of applications) {
      // console.log("app", app)
      // check job deadline
      const job = await strapi.db.query('api::jobposting.jobposting').findOne({
        where: { documentId: app?.job?.documentId },
        select: ['deadline_date'],
      });
      // console.log("jobjobjobjob", job)

      if (job?.deadline_date && new Date() < new Date(job.deadline_date)) {
        // ✅ still editable, update snapshot with fully populated applicant
        await strapi.db.query('api::application.application').update({
          where: { id: app.id },
          data: {
            snapshot_profile: {
              documentId: fullApplicant.documentId,
              employee_number: fullApplicant.employee_number,
              first_name: fullApplicant.first_name,
              middle_name: fullApplicant.middle_name,
              last_name: fullApplicant.last_name,
              extension_name: fullApplicant.extension_name,
              nickname: fullApplicant.nickname,
              email_address: fullApplicant.email_address,
              mobile_number: fullApplicant.mobile_number,
              contact_number: fullApplicant.contact_number,
              telephone_number: fullApplicant.telephone_number,
              publication: fullApplicant.publication,
              birth_date: fullApplicant.birth_date,
              birth_place: fullApplicant.birth_place,
              gender: fullApplicant.gender,
              civil_status: fullApplicant.civil_status,
              citizenship: fullApplicant.citizenship,
              religion: fullApplicant.religion,
              naturalized: fullApplicant.naturalized,
              height: fullApplicant.height,
              weight: fullApplicant.weight,
              blood_type: fullApplicant.blood_type,
              pagibig: fullApplicant.pagibig,
              gsis: fullApplicant.gsis,
              philhealth: fullApplicant.philhealth,
              tin: fullApplicant.tin,
              sss: fullApplicant.sss,
              govt_issued_id: fullApplicant.govt_issued_id,
              govt_id_issued_number: fullApplicant.govt_id_issued_number,
              govt_id_issued_place: fullApplicant.govt_id_issued_place,
              govt_id_date_issued: fullApplicant.govt_id_date_issued,
              govt_id_valid_until: fullApplicant.govt_id_valid_until,
              house_number: fullApplicant.house_number,
              street: fullApplicant.street,
              subdivision: fullApplicant.subdivision,
              barangay: fullApplicant.barangay,
              city: fullApplicant.city,
              province: fullApplicant.province,
              country: fullApplicant.country,
              zip_code: fullApplicant.zip_code,
              permanent_house_number: fullApplicant.permanent_house_number,
              permanent_street: fullApplicant.permanent_street,
              permanent_subdivision: fullApplicant.permanent_subdivision,
              permanent_barangay: fullApplicant.permanent_barangay,
              permanent_city: fullApplicant.permanent_city,
              permanent_province: fullApplicant.permanent_province,
              permanent_country: fullApplicant.permanent_country,
              permanent_telephone_number: fullApplicant.permanent_telephone_number,
              permanent_zip_code: fullApplicant.permanent_zip_code,
              image_path: fullApplicant.image_path,
              application_letter_path: fullApplicant.application_letter_path,
              pds_path: fullApplicant.pds_path,
              employment_certificate_path: fullApplicant.employment_certificate_path,
              tor_path: fullApplicant.tor_path,
              coe_path: fullApplicant.coe_path,
              training_certificate_path: fullApplicant.training_certificate_path,
              info_sheet_path: fullApplicant.info_sheet_path,
              curriculum_vitae_path: fullApplicant.curriculum_vitae_path,
              performance_path: fullApplicant.performance_path,
              wexp_path: fullApplicant.wexp_path,
              pending_cases: fullApplicant.pending_cases,
              specify_referral: fullApplicant.specify_referral,
              remarks: fullApplicant.remarks,
              qualified: fullApplicant.qualified,
              employee_id: fullApplicant.employee_id,
              status_of_eployment: fullApplicant.status_of_eployment,
              submitted_date: fullApplicant.submitted_date,
              institution: fullApplicant.institution,
              application_status: fullApplicant.application_status,
              place_of_birth: fullApplicant.place_of_birth,
              isPWD: fullApplicant.isPWD,
              is_government: fullApplicant.is_government,
              respondent_to: fullApplicant.respondent_to,
              present_address: fullApplicant.present_address,
              ethnicity: fullApplicant.ethnicity,
              character_reference: fullApplicant.character_reference,
              contact_number_secondary: fullApplicant.contact_number_secondary,
              admin_case: fullApplicant.admin_case,
              admin_case_details: fullApplicant.admin_case_details,
              crime_charge: fullApplicant.crime_charge,
              crime_date: fullApplicant.crime_date,
              crime_case_status: fullApplicant.crime_case_status,
              is_fillouted: fullApplicant.is_fillouted,
              profile_picture: fullApplicant.profile_picture,
              education_attachment: fullApplicant.education_attachment,
              eligibility_attachment: fullApplicant.eligibility_attachment,
              work_experience_attachment: fullApplicant.work_experience_attachment,
              training_attachment: fullApplicant.training_attachment,
              award_attachment: fullApplicant.award_attachment,
              merged_pdf: fullApplicant.merged_pdf
            },
            snapshot_experiences: fullApplicant.applicant_work_experiences || [],
            snapshot_trainings: fullApplicant.applicant_trainings || [],
            snapshot_awards: fullApplicant.applicant_awards || [],
            snapshot_eligibilities: fullApplicant.applicant_eligibilities || [],
            snapshot_educations: fullApplicant.applicant_educations || [],
            snapshot_attachment: fullApplicant.applicant_attachedment_form || [],
          },
        });
      }
    }
  },
};
