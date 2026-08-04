import type { Schema, Struct } from '@strapi/strapi';

export interface AdminApiToken extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_api_tokens';
  info: {
    description: '';
    displayName: 'Api Token';
    name: 'Api Token';
    pluralName: 'api-tokens';
    singularName: 'api-token';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    accessKey: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }> &
      Schema.Attribute.DefaultTo<''>;
    encryptedKey: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    expiresAt: Schema.Attribute.DateTime;
    lastUsedAt: Schema.Attribute.DateTime;
    lifespan: Schema.Attribute.BigInteger;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::api-token'> &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'admin::api-token-permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    type: Schema.Attribute.Enumeration<['read-only', 'full-access', 'custom']> &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'read-only'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminApiTokenPermission extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_api_token_permissions';
  info: {
    description: '';
    displayName: 'API Token Permission';
    name: 'API Token Permission';
    pluralName: 'api-token-permissions';
    singularName: 'api-token-permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::api-token-permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    token: Schema.Attribute.Relation<'manyToOne', 'admin::api-token'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminPermission extends Struct.CollectionTypeSchema {
  collectionName: 'admin_permissions';
  info: {
    description: '';
    displayName: 'Permission';
    name: 'Permission';
    pluralName: 'permissions';
    singularName: 'permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    actionParameters: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
    conditions: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<[]>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::permission'> &
      Schema.Attribute.Private;
    properties: Schema.Attribute.JSON & Schema.Attribute.DefaultTo<{}>;
    publishedAt: Schema.Attribute.DateTime;
    role: Schema.Attribute.Relation<'manyToOne', 'admin::role'>;
    subject: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminRole extends Struct.CollectionTypeSchema {
  collectionName: 'admin_roles';
  info: {
    description: '';
    displayName: 'Role';
    name: 'Role';
    pluralName: 'roles';
    singularName: 'role';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    code: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::role'> &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<'oneToMany', 'admin::permission'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<'manyToMany', 'admin::user'>;
  };
}

export interface AdminTransferToken extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_transfer_tokens';
  info: {
    description: '';
    displayName: 'Transfer Token';
    name: 'Transfer Token';
    pluralName: 'transfer-tokens';
    singularName: 'transfer-token';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    accessKey: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }> &
      Schema.Attribute.DefaultTo<''>;
    expiresAt: Schema.Attribute.DateTime;
    lastUsedAt: Schema.Attribute.DateTime;
    lifespan: Schema.Attribute.BigInteger;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token-permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminTransferTokenPermission
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_transfer_token_permissions';
  info: {
    description: '';
    displayName: 'Transfer Token Permission';
    name: 'Transfer Token Permission';
    pluralName: 'transfer-token-permissions';
    singularName: 'transfer-token-permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'admin::transfer-token-permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    token: Schema.Attribute.Relation<'manyToOne', 'admin::transfer-token'>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface AdminUser extends Struct.CollectionTypeSchema {
  collectionName: 'admin_users';
  info: {
    description: '';
    displayName: 'User';
    name: 'User';
    pluralName: 'users';
    singularName: 'user';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    blocked: Schema.Attribute.Boolean &
      Schema.Attribute.Private &
      Schema.Attribute.DefaultTo<false>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    email: Schema.Attribute.Email &
      Schema.Attribute.Required &
      Schema.Attribute.Private &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    firstname: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    isActive: Schema.Attribute.Boolean &
      Schema.Attribute.Private &
      Schema.Attribute.DefaultTo<false>;
    lastname: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<'oneToMany', 'admin::user'> &
      Schema.Attribute.Private;
    password: Schema.Attribute.Password &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    preferedLanguage: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    registrationToken: Schema.Attribute.String & Schema.Attribute.Private;
    resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
    roles: Schema.Attribute.Relation<'manyToMany', 'admin::role'> &
      Schema.Attribute.Private;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    username: Schema.Attribute.String;
  };
}

export interface ApiApplicantAccomplishmentApplicantAccomplishment
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_accomplishments';
  info: {
    description: '';
    displayName: 'applicant_accomplishment';
    pluralName: 'applicant-accomplishments';
    singularName: 'applicant-accomplishment';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios',
      true
    >;
    category: Schema.Attribute.Enumeration<
      [
        'Publications/Papers - Single Authorship',
        'Publications/Papers - Multi-Authorship (1st)',
        'Publications/Papers - Multi-Authorship (2nd)',
        'Publications/Papers - Multi-Authorship (3rd or beyond)',
        'Patent/Copyright - Single Authorship',
        'Patent/Copyright - Multi-Authorship (1st)',
        'Patent/Copyright - Multi-Authorship (2nd)',
        'Patent/Copyright - Multi-Authorship (3rd or beyond)',
        'Speaker/Paper Presentation',
        'Commercialized Technology - Project Leader (less than 3)',
        'Commercialized Technology - Project Leader (more than 3)',
        'Commercialized Technology - Asst. Project Leader/Member (less than 3)',
        'Commercialized Technology - Member (3 or more)',
      ]
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date_granted: Schema.Attribute.Date;
    hr_remarks: Schema.Attribute.Enumeration<['Relevant', 'Not Applicable']>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-accomplishment.applicant-accomplishment'
    > &
      Schema.Attribute.Private;
    points: Schema.Attribute.Integer;
    positions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    title: Schema.Attribute.Text & Schema.Attribute.Required;
    type: Schema.Attribute.Enumeration<['Individual', 'Group']>;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiApplicantAwardApplicantAward
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_awards';
  info: {
    description: '';
    displayName: 'applicant_award';
    pluralName: 'applicant-awards';
    singularName: 'applicant-award';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    award_type: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date_granted: Schema.Attribute.Date;
    hr_remarks: Schema.Attribute.Enumeration<['Relevant', 'Not Applicable']>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-award.applicant-award'
    > &
      Schema.Attribute.Private;
    number: Schema.Attribute.Integer;
    points: Schema.Attribute.Integer;
    positions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    recognition_category: Schema.Attribute.String;
    recognition_details: Schema.Attribute.String;
    recognition_provider: Schema.Attribute.String;
    recognition_scope: Schema.Attribute.String;
    recognition_subcategory: Schema.Attribute.String;
    recognition_type: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiApplicantEducationApplicantEducation
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_educations';
  info: {
    description: '';
    displayName: 'applicant_education';
    pluralName: 'applicant-educations';
    singularName: 'applicant-education';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant_id: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    awards: Schema.Attribute.Text;
    course: Schema.Attribute.Text;
    courses: Schema.Attribute.Relation<'oneToMany', 'api::course.course'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    degree: Schema.Attribute.Text;
    education_level: Schema.Attribute.Text;
    highest_level: Schema.Attribute.Text;
    hr_remarks: Schema.Attribute.Text;
    is_highest_education: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-education.applicant-education'
    > &
      Schema.Attribute.Private;
    ongoing: Schema.Attribute.Boolean;
    publishedAt: Schema.Attribute.DateTime;
    school_name: Schema.Attribute.Text;
    specify_others: Schema.Attribute.Text;
    units_earned: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year_from: Schema.Attribute.Date;
    year_graduated: Schema.Attribute.Text;
    year_to: Schema.Attribute.Date;
  };
}

export interface ApiApplicantEligibilityApplicantEligibility
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_eligibilities';
  info: {
    description: '';
    displayName: 'applicant_eligibility';
    pluralName: 'applicant-eligibilities';
    singularName: 'applicant-eligibility';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    eligibility_category: Schema.Attribute.Relation<
      'manyToMany',
      'api::eligibility.eligibility'
    >;
    exam_date: Schema.Attribute.DateTime;
    exam_place: Schema.Attribute.Text;
    hr_remarks: Schema.Attribute.Text;
    license_number: Schema.Attribute.Text;
    license_validity: Schema.Attribute.DateTime;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-eligibility.applicant-eligibility'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    rating: Schema.Attribute.Text;
    specific_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiApplicantExaminationApplicantExamination
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_examinations';
  info: {
    description: '';
    displayName: 'Applicant_Examination';
    pluralName: 'applicant-examinations';
    singularName: 'applicant-examination';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicants: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date_of_examination: Schema.Attribute.DateTime;
    exam_type: Schema.Attribute.String;
    examMode: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-examination.applicant-examination'
    > &
      Schema.Attribute.Private;
    notified: Schema.Attribute.Boolean;
    place_of_examination: Schema.Attribute.String;
    positions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    psychosocial_test: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    rating: Schema.Attribute.Decimal;
    remarks: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year: Schema.Attribute.String;
    zoom_link: Schema.Attribute.String;
  };
}

export interface ApiApplicantFormApplicantForm
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_forms';
  info: {
    description: '';
    displayName: 'applicant_attachment';
    pluralName: 'applicant-forms';
    singularName: 'applicant-form';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'oneToOne',
      'api::applicant.applicant'
    >;
    attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios',
      true
    >;
    coe: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-form.applicant-form'
    > &
      Schema.Attribute.Private;
    performance_evaluation: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiApplicantInterviewAssessmentApplicantInterviewAssessment
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_interview_assessments';
  info: {
    description: '';
    displayName: 'Applicant_Interview_Assessment';
    pluralName: 'applicant-interview-assessments';
    singularName: 'applicant-interview-assessment';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    adaptability_comments: Schema.Attribute.Text;
    adaptability_rating: Schema.Attribute.Integer;
    applicants: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant.applicant'
    >;
    comment_and_recommendation: Schema.Attribute.Text;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    education_comments: Schema.Attribute.Text;
    education_rating: Schema.Attribute.Integer;
    eligibility_comments: Schema.Attribute.Text;
    eligibility_rating: Schema.Attribute.Integer;
    extra_curricular_comments: Schema.Attribute.Text;
    extra_curricular_rating: Schema.Attribute.Integer;
    interpersonal_skills_comments: Schema.Attribute.Text;
    interpersonal_skills_rating: Schema.Attribute.Integer;
    interviewers: Schema.Attribute.Relation<
      'manyToMany',
      'api::interviewer.interviewer'
    >;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-interview-assessment.applicant-interview-assessment'
    > &
      Schema.Attribute.Private;
    organizational_awareness_comments: Schema.Attribute.Text;
    organizational_awareness_rating: Schema.Attribute.Integer;
    overall_assessment_rating: Schema.Attribute.Enumeration<
      [
        'Outstanding',
        'Better than required',
        'Meets requirement',
        'Unsatisfactory',
      ]
    >;
    personal_development_comments: Schema.Attribute.Text;
    personal_development_rating: Schema.Attribute.Integer;
    positions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    technical_skills_comments: Schema.Attribute.Text;
    technical_skills_rating: Schema.Attribute.Integer;
    technology_application_comments: Schema.Attribute.Text;
    technology_application_rating: Schema.Attribute.Integer;
    training_comments: Schema.Attribute.Text;
    training_rating: Schema.Attribute.Integer;
    type_of_application: Schema.Attribute.Enumeration<
      ['Internal', 'Government', 'Non-Government']
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    work_experience_comments: Schema.Attribute.Text;
    work_experience_rating: Schema.Attribute.Integer;
    year: Schema.Attribute.String;
  };
}

export interface ApiApplicantInterviewApplicantInterview
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_interviews';
  info: {
    description: '';
    displayName: 'Applicant_Interview';
    pluralName: 'applicant-interviews';
    singularName: 'applicant-interview';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicants: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date_of_interview: Schema.Attribute.DateTime;
    interviewMode: Schema.Attribute.String;
    interviewType: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-interview.applicant-interview'
    > &
      Schema.Attribute.Private;
    notified: Schema.Attribute.Boolean;
    place_of_interview: Schema.Attribute.String;
    positions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    remarks: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year: Schema.Attribute.String;
    zoom_link: Schema.Attribute.String;
  };
}

export interface ApiApplicantSummaryProfileApplicantSummaryProfile
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_summary_profiles';
  info: {
    displayName: 'Applicant_Summary_Profile';
    pluralName: 'applicant-summary-profiles';
    singularName: 'applicant-summary-profile';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'oneToOne',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-summary-profile.applicant-summary-profile'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year: Schema.Attribute.String;
  };
}

export interface ApiApplicantTrainingApplicantTraining
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_trainings';
  info: {
    description: '';
    displayName: 'applicant_training';
    pluralName: 'applicant-trainings';
    singularName: 'applicant-training';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant_id: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    hour_decimal: Schema.Attribute.Decimal;
    hr_remarks: Schema.Attribute.Text;
    inclusive_date_from: Schema.Attribute.DateTime;
    inclusive_date_to: Schema.Attribute.DateTime;
    is_govt_service: Schema.Attribute.Boolean;
    is_present_work: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-training.applicant-training'
    > &
      Schema.Attribute.Private;
    number_hours: Schema.Attribute.Integer;
    publishedAt: Schema.Attribute.DateTime;
    specify_training: Schema.Attribute.Text;
    title_of_training: Schema.Attribute.Text;
    type_of_training: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiApplicantWorkExperienceApplicantWorkExperience
  extends Struct.CollectionTypeSchema {
  collectionName: 'applicant_work_experiences';
  info: {
    description: '';
    displayName: 'applicant_work_experience';
    pluralName: 'applicant-work-experiences';
    singularName: 'applicant-work-experience';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    accomplishment: Schema.Attribute.Text;
    actual_duties: Schema.Attribute.Text;
    applicant_id: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    employer_address: Schema.Attribute.Text;
    employer_name: Schema.Attribute.Text & Schema.Attribute.Required;
    hr_remarks: Schema.Attribute.Text;
    inclusive_date_from: Schema.Attribute.DateTime & Schema.Attribute.Required;
    inclusive_date_to: Schema.Attribute.DateTime & Schema.Attribute.Required;
    is_govt_service: Schema.Attribute.Boolean;
    is_present_work: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-work-experience.applicant-work-experience'
    > &
      Schema.Attribute.Private;
    monthly_salary: Schema.Attribute.Decimal;
    office: Schema.Attribute.Text;
    position_title: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    reason_for_leaving: Schema.Attribute.Text;
    status_of_employment: Schema.Attribute.Text;
    supervisor_name: Schema.Attribute.String;
    supervisor_position: Schema.Attribute.Text;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year_decimal: Schema.Attribute.Decimal;
  };
}

export interface ApiApplicantApplicant extends Struct.CollectionTypeSchema {
  collectionName: 'applicants';
  info: {
    description: '';
    displayName: 'applicant';
    pluralName: 'applicants';
    singularName: 'applicant';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    admin_case: Schema.Attribute.Boolean;
    admin_case_details: Schema.Attribute.String;
    applicant_accomplishments: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-accomplishment.applicant-accomplishment'
    >;
    applicant_attachedment_form: Schema.Attribute.Relation<
      'oneToOne',
      'api::applicant-form.applicant-form'
    >;
    applicant_awards: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-award.applicant-award'
    >;
    applicant_educations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-education.applicant-education'
    >;
    applicant_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-eligibility.applicant-eligibility'
    >;
    applicant_examinations: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-examination.applicant-examination'
    >;
    applicant_interview_assessments: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-interview-assessment.applicant-interview-assessment'
    >;
    applicant_interviews: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-interview.applicant-interview'
    >;
    applicant_summary_profile: Schema.Attribute.Relation<
      'oneToOne',
      'api::applicant-summary-profile.applicant-summary-profile'
    >;
    applicant_trainings: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-training.applicant-training'
    >;
    applicant_work_experiences: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-work-experience.applicant-work-experience'
    >;
    application_letter_path: Schema.Attribute.String;
    application_status: Schema.Attribute.Boolean;
    applications: Schema.Attribute.Relation<
      'oneToMany',
      'api::application.application'
    >;
    award_attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    barangay: Schema.Attribute.String;
    birth_date: Schema.Attribute.Date;
    birth_place: Schema.Attribute.Text;
    blood_type: Schema.Attribute.String;
    character_reference: Schema.Attribute.JSON;
    citizenship: Schema.Attribute.String;
    city: Schema.Attribute.String;
    civil_status: Schema.Attribute.String;
    coe_path: Schema.Attribute.String;
    contact_number: Schema.Attribute.String;
    contact_number_secondary: Schema.Attribute.String;
    country: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    crime_case_status: Schema.Attribute.String;
    crime_charge: Schema.Attribute.Boolean;
    crime_date: Schema.Attribute.Date;
    curriculum_vitae_path: Schema.Attribute.String;
    education_attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    eligibility_attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    email_address: Schema.Attribute.String;
    employee_id: Schema.Attribute.Text;
    employee_number: Schema.Attribute.String;
    employment_certificate_path: Schema.Attribute.String;
    ethnicity: Schema.Attribute.String;
    extension_name: Schema.Attribute.String;
    first_name: Schema.Attribute.String;
    gender: Schema.Attribute.String;
    govt_id_date_issued: Schema.Attribute.String;
    govt_id_issued_number: Schema.Attribute.String;
    govt_id_issued_place: Schema.Attribute.String;
    govt_id_valid_until: Schema.Attribute.String;
    govt_issued_id: Schema.Attribute.String;
    gsis: Schema.Attribute.String;
    height: Schema.Attribute.String;
    house_number: Schema.Attribute.String;
    image_path: Schema.Attribute.String;
    info_sheet_path: Schema.Attribute.String;
    institution: Schema.Attribute.Boolean;
    is_fillouted: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    is_government: Schema.Attribute.Boolean;
    isPWD: Schema.Attribute.Boolean;
    jobIds: Schema.Attribute.Relation<
      'manyToMany',
      'api::jobposting.jobposting'
    >;
    last_name: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant.applicant'
    > &
      Schema.Attribute.Private;
    merged_awards_accomplishments: Schema.Attribute.Relation<
      'oneToMany',
      'api::merged-awards-accomplishment.merged-awards-accomplishment'
    >;
    merged_pdf: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    middle_name: Schema.Attribute.String;
    mobile_number: Schema.Attribute.BigInteger;
    naturalized: Schema.Attribute.String;
    nickname: Schema.Attribute.String;
    notifications: Schema.Attribute.Relation<
      'oneToMany',
      'api::notification.notification'
    >;
    pagibig: Schema.Attribute.String;
    pds_path: Schema.Attribute.Text;
    pending_cases: Schema.Attribute.Text;
    performance_path: Schema.Attribute.String;
    permanent_barangay: Schema.Attribute.Text;
    permanent_city: Schema.Attribute.String;
    permanent_country: Schema.Attribute.String;
    permanent_house_number: Schema.Attribute.String;
    permanent_province: Schema.Attribute.String;
    permanent_street: Schema.Attribute.String;
    permanent_subdivision: Schema.Attribute.String;
    permanent_telephone_number: Schema.Attribute.String;
    permanent_zip_code: Schema.Attribute.Text;
    philhealth: Schema.Attribute.String;
    place_of_birth: Schema.Attribute.Text;
    present_address: Schema.Attribute.String;
    profile_picture: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    province: Schema.Attribute.String;
    publication: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    qualified: Schema.Attribute.Boolean;
    religion: Schema.Attribute.String;
    remarks: Schema.Attribute.Text;
    respondent_to: Schema.Attribute.String;
    specific_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    >;
    specify_referral: Schema.Attribute.Text;
    sss: Schema.Attribute.String;
    status_of_eployment: Schema.Attribute.Text;
    street: Schema.Attribute.String;
    subdivision: Schema.Attribute.String;
    submitted_date: Schema.Attribute.DateTime;
    telephone_number: Schema.Attribute.String;
    tin: Schema.Attribute.String;
    tor_path: Schema.Attribute.String;
    training_attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    training_certificate_path: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    weight: Schema.Attribute.String;
    wexp_path: Schema.Attribute.String;
    work_experience_attachment: Schema.Attribute.Media<
      'images' | 'files' | 'videos' | 'audios'
    >;
    zip_code: Schema.Attribute.Text;
  };
}

export interface ApiApplicationApplication extends Struct.CollectionTypeSchema {
  collectionName: 'applications';
  info: {
    description: '';
    displayName: 'Application';
    pluralName: 'applications';
    singularName: 'application';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    application_status: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    date_applied: Schema.Attribute.DateTime;
    job: Schema.Attribute.Relation<'manyToOne', 'api::jobposting.jobposting'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::application.application'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    snapshot_attachment: Schema.Attribute.JSON;
    snapshot_awards: Schema.Attribute.JSON;
    snapshot_educations: Schema.Attribute.JSON;
    snapshot_eligibilities: Schema.Attribute.JSON;
    snapshot_experiences: Schema.Attribute.JSON;
    snapshot_profile: Schema.Attribute.JSON;
    snapshot_trainings: Schema.Attribute.JSON;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiCourseCourse extends Struct.CollectionTypeSchema {
  collectionName: 'courses';
  info: {
    description: '';
    displayName: 'course';
    pluralName: 'courses';
    singularName: 'course';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    abbri: Schema.Attribute.String;
    applicant_education: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant-education.applicant-education'
    >;
    category: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    level: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::course.course'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiCustomCustom extends Struct.CollectionTypeSchema {
  collectionName: 'customs';
  info: {
    description: '';
    displayName: 'custom';
    pluralName: 'customs';
    singularName: 'custom';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::custom.custom'
    > &
      Schema.Attribute.Private;
    margin: Schema.Attribute.String;
    name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    section_number: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiEligibilityEligibility extends Struct.CollectionTypeSchema {
  collectionName: 'eligibilities';
  info: {
    description: '';
    displayName: 'eligibility';
    pluralName: 'eligibilities';
    singularName: 'eligibility';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant_eligibilities: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-eligibility.applicant-eligibility'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    index: Schema.Attribute.Integer;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::eligibility.eligibility'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    specific_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
  };
}

export interface ApiEvaluationCriteriaEvaluationCriteria
  extends Struct.CollectionTypeSchema {
  collectionName: 'evaluation_criterias';
  info: {
    description: '';
    displayName: 'evaluation_criteria';
    pluralName: 'evaluation-criterias';
    singularName: 'evaluation-criteria';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    educationCriteria: Schema.Attribute.JSON;
    effectivity_date: Schema.Attribute.DateTime;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::evaluation-criteria.evaluation-criteria'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    trainingCriteria: Schema.Attribute.JSON;
    type: Schema.Attribute.Enumeration<
      ['Education', 'Training', 'Work Experience']
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
    workExpCriteria: Schema.Attribute.JSON;
  };
}

export interface ApiInterviewerInterviewer extends Struct.CollectionTypeSchema {
  collectionName: 'interviewers';
  info: {
    displayName: 'Interviewer';
    pluralName: 'interviewers';
    singularName: 'interviewer';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant_interview_assessments: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-interview-assessment.applicant-interview-assessment'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    division: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::interviewer.interviewer'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    position: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    section: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiJobpostingJobposting extends Struct.CollectionTypeSchema {
  collectionName: 'jobpostings';
  info: {
    description: '';
    displayName: 'jobposting';
    pluralName: 'jobpostings';
    singularName: 'jobposting';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicants: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant.applicant'
    >;
    applications: Schema.Attribute.Relation<
      'oneToMany',
      'api::application.application'
    >;
    brief_description: Schema.Attribute.Text;
    brief_description_richtext: Schema.Attribute.RichText;
    compensation_package: Schema.Attribute.Text;
    compensation_package_richtext: Schema.Attribute.RichText;
    contract_date_from: Schema.Attribute.DateTime;
    contract_date_to: Schema.Attribute.DateTime;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    deadline_date: Schema.Attribute.DateTime;
    duties_responsibilities: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::jobposting.jobposting'
    > &
      Schema.Attribute.Private;
    number_of_vacancy: Schema.Attribute.Integer;
    other_qualifications: Schema.Attribute.Text;
    other_qualifications_richtext: Schema.Attribute.RichText;
    position_type: Schema.Attribute.Text;
    postions: Schema.Attribute.Relation<'manyToMany', 'api::postion.postion'>;
    processing_date: Schema.Attribute.DateTime;
    publish_date: Schema.Attribute.DateTime;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
  };
}

export interface ApiMergedAwardsAccomplishmentMergedAwardsAccomplishment
  extends Struct.CollectionTypeSchema {
  collectionName: 'merged_awards_accomplishments';
  info: {
    description: '';
    displayName: 'merged_awards_accomplishment';
    pluralName: 'merged-awards-accomplishments';
    singularName: 'merged-awards-accomplishment';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    applicant_accomplishments: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-accomplishment.applicant-accomplishment'
    >;
    applicant_awards: Schema.Attribute.Relation<
      'oneToMany',
      'api::applicant-award.applicant-award'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::merged-awards-accomplishment.merged-awards-accomplishment'
    > &
      Schema.Attribute.Private;
    position: Schema.Attribute.Relation<'oneToOne', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    year: Schema.Attribute.String;
  };
}

export interface ApiNotificationNotification
  extends Struct.CollectionTypeSchema {
  collectionName: 'notifications';
  info: {
    displayName: 'notification';
    pluralName: 'notifications';
    singularName: 'notification';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::notification.notification'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    notification_date: Schema.Attribute.Date;
    notification_description: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface ApiPlaceOfAssignmentPlaceOfAssignment
  extends Struct.CollectionTypeSchema {
  collectionName: 'place_of_assignments';
  info: {
    description: '';
    displayName: 'place_of_assignment';
    pluralName: 'place-of-assignments';
    singularName: 'place-of-assignment';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::place-of-assignment.place-of-assignment'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.Text;
    postions: Schema.Attribute.Relation<'oneToMany', 'api::postion.postion'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
  };
}

export interface ApiPostionPostion extends Struct.CollectionTypeSchema {
  collectionName: 'postions';
  info: {
    description: '';
    displayName: 'position';
    pluralName: 'postions';
    singularName: 'postion';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    applicant_accomplishments: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-accomplishment.applicant-accomplishment'
    >;
    applicant_awards: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-award.applicant-award'
    >;
    applicant_examinations: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-examination.applicant-examination'
    >;
    applicant_interview_assessments: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-interview-assessment.applicant-interview-assessment'
    >;
    applicant_interviews: Schema.Attribute.Relation<
      'manyToMany',
      'api::applicant-interview.applicant-interview'
    >;
    area_code: Schema.Attribute.Text;
    area_type: Schema.Attribute.Text;
    classification: Schema.Attribute.String;
    competency_requirements: Schema.Attribute.Text;
    competency_requirements_richtext: Schema.Attribute.Blocks;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    csc_education: Schema.Attribute.String;
    csc_eligibility: Schema.Attribute.String;
    csc_eligibility_group: Schema.Attribute.Text;
    csc_training_requirements: Schema.Attribute.String;
    csc_work_experience: Schema.Attribute.String;
    date_vacated: Schema.Attribute.DateTime;
    deleted_by: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::users-permissions.user'
    >;
    department_id: Schema.Attribute.Integer;
    division: Schema.Attribute.String;
    division_id: Schema.Attribute.BigInteger;
    education: Schema.Attribute.Text;
    education_criteria: Schema.Attribute.Text;
    eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::eligibility.eligibility'
    >;
    eligibility: Schema.Attribute.Text;
    experience: Schema.Attribute.Text;
    hours_required: Schema.Attribute.Integer;
    hrmis_id: Schema.Attribute.Integer;
    incumbent_id: Schema.Attribute.BigInteger;
    item_number: Schema.Attribute.Text;
    jobpostings: Schema.Attribute.Relation<
      'manyToMany',
      'api::jobposting.jobposting'
    >;
    level: Schema.Attribute.Text;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::postion.postion'
    > &
      Schema.Attribute.Private;
    office_id: Schema.Attribute.Integer;
    other_training: Schema.Attribute.Text;
    place_of_assignment: Schema.Attribute.Relation<
      'manyToOne',
      'api::place-of-assignment.place-of-assignment'
    >;
    place_of_assignment_id: Schema.Attribute.Integer;
    position_level: Schema.Attribute.Integer;
    position_salary_amount: Schema.Attribute.String;
    position_salary_grade: Schema.Attribute.Text;
    position_salary_step: Schema.Attribute.String;
    position_status: Schema.Attribute.Text;
    position_title: Schema.Attribute.Text;
    position_type: Schema.Attribute.Text;
    preferred_qualification: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    salary_amount: Schema.Attribute.Decimal;
    salary_grade: Schema.Attribute.Text;
    salary_grade_id: Schema.Attribute.Integer;
    section: Schema.Attribute.String;
    section_id: Schema.Attribute.Integer;
    special_skill: Schema.Attribute.Text;
    specific_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    >;
    step_id: Schema.Attribute.Integer;
    training: Schema.Attribute.String;
    training_type: Schema.Attribute.Text;
    tranche_id: Schema.Attribute.Integer;
    updated_bies: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    >;
    years_required: Schema.Attribute.Integer;
  };
}

export interface ApiProjectProject extends Struct.CollectionTypeSchema {
  collectionName: 'projects';
  info: {
    description: '';
    displayName: 'project';
    pluralName: 'projects';
    singularName: 'project';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    code: Schema.Attribute.Text;
    contract_date_from: Schema.Attribute.DateTime;
    contract_date_to: Schema.Attribute.DateTime;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::project.project'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.Text;
    place_of_assignment: Schema.Attribute.Relation<
      'oneToOne',
      'api::place-of-assignment.place-of-assignment'
    >;
    position_type: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    user: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
  };
}

export interface ApiSpecificEligibilitySpecificEligibility
  extends Struct.CollectionTypeSchema {
  collectionName: 'specific_eligibilities';
  info: {
    description: '';
    displayName: 'specific_eligibility';
    pluralName: 'specific-eligibilities';
    singularName: 'specific-eligibility';
  };
  options: {
    draftAndPublish: true;
  };
  attributes: {
    admin: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.user'
    >;
    applicant: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant.applicant'
    >;
    applicant_eligibility: Schema.Attribute.Relation<
      'manyToOne',
      'api::applicant-eligibility.applicant-eligibility'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    eligibility: Schema.Attribute.Relation<
      'manyToOne',
      'api::eligibility.eligibility'
    >;
    index: Schema.Attribute.Integer;
    level: Schema.Attribute.Integer;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.Text;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginContentReleasesRelease
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_releases';
  info: {
    displayName: 'Release';
    pluralName: 'releases';
    singularName: 'release';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    actions: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release-action'
    >;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    publishedAt: Schema.Attribute.DateTime;
    releasedAt: Schema.Attribute.DateTime;
    scheduledAt: Schema.Attribute.DateTime;
    status: Schema.Attribute.Enumeration<
      ['ready', 'blocked', 'failed', 'done', 'empty']
    > &
      Schema.Attribute.Required;
    timezone: Schema.Attribute.String;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginContentReleasesReleaseAction
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_release_actions';
  info: {
    displayName: 'Release Action';
    pluralName: 'release-actions';
    singularName: 'release-action';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    contentType: Schema.Attribute.String & Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    entryDocumentId: Schema.Attribute.String;
    isEntryValid: Schema.Attribute.Boolean;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::content-releases.release-action'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    release: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::content-releases.release'
    >;
    type: Schema.Attribute.Enumeration<['publish', 'unpublish']> &
      Schema.Attribute.Required;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginI18NLocale extends Struct.CollectionTypeSchema {
  collectionName: 'i18n_locale';
  info: {
    collectionName: 'locales';
    description: '';
    displayName: 'Locale';
    pluralName: 'locales';
    singularName: 'locale';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    code: Schema.Attribute.String & Schema.Attribute.Unique;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::i18n.locale'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.SetMinMax<
        {
          max: 50;
          min: 1;
        },
        number
      >;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginReviewWorkflowsWorkflow
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_workflows';
  info: {
    description: '';
    displayName: 'Workflow';
    name: 'Workflow';
    pluralName: 'workflows';
    singularName: 'workflow';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    contentTypes: Schema.Attribute.JSON &
      Schema.Attribute.Required &
      Schema.Attribute.DefaultTo<'[]'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    publishedAt: Schema.Attribute.DateTime;
    stageRequiredToPublish: Schema.Attribute.Relation<
      'oneToOne',
      'plugin::review-workflows.workflow-stage'
    >;
    stages: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow-stage'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginReviewWorkflowsWorkflowStage
  extends Struct.CollectionTypeSchema {
  collectionName: 'strapi_workflows_stages';
  info: {
    description: '';
    displayName: 'Stages';
    name: 'Workflow Stage';
    pluralName: 'workflow-stages';
    singularName: 'workflow-stage';
  };
  options: {
    draftAndPublish: false;
    version: '1.1.0';
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    color: Schema.Attribute.String & Schema.Attribute.DefaultTo<'#4945FF'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::review-workflows.workflow-stage'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String;
    permissions: Schema.Attribute.Relation<'manyToMany', 'admin::permission'>;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    workflow: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::review-workflows.workflow'
    >;
  };
}

export interface PluginUploadFile extends Struct.CollectionTypeSchema {
  collectionName: 'files';
  info: {
    description: '';
    displayName: 'File';
    pluralName: 'files';
    singularName: 'file';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    alternativeText: Schema.Attribute.String;
    caption: Schema.Attribute.String;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    ext: Schema.Attribute.String;
    folder: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'> &
      Schema.Attribute.Private;
    folderPath: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    formats: Schema.Attribute.JSON;
    hash: Schema.Attribute.String & Schema.Attribute.Required;
    height: Schema.Attribute.Integer;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::upload.file'
    > &
      Schema.Attribute.Private;
    mime: Schema.Attribute.String & Schema.Attribute.Required;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    previewUrl: Schema.Attribute.String;
    provider: Schema.Attribute.String & Schema.Attribute.Required;
    provider_metadata: Schema.Attribute.JSON;
    publishedAt: Schema.Attribute.DateTime;
    related: Schema.Attribute.Relation<'morphToMany'>;
    size: Schema.Attribute.Decimal & Schema.Attribute.Required;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    url: Schema.Attribute.String & Schema.Attribute.Required;
    width: Schema.Attribute.Integer;
  };
}

export interface PluginUploadFolder extends Struct.CollectionTypeSchema {
  collectionName: 'upload_folders';
  info: {
    displayName: 'Folder';
    pluralName: 'folders';
    singularName: 'folder';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    children: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.folder'>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    files: Schema.Attribute.Relation<'oneToMany', 'plugin::upload.file'>;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::upload.folder'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    parent: Schema.Attribute.Relation<'manyToOne', 'plugin::upload.folder'>;
    path: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 1;
      }>;
    pathId: Schema.Attribute.Integer &
      Schema.Attribute.Required &
      Schema.Attribute.Unique;
    publishedAt: Schema.Attribute.DateTime;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginUsersPermissionsPermission
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_permissions';
  info: {
    description: '';
    displayName: 'Permission';
    name: 'permission';
    pluralName: 'permissions';
    singularName: 'permission';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    action: Schema.Attribute.String & Schema.Attribute.Required;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.permission'
    > &
      Schema.Attribute.Private;
    publishedAt: Schema.Attribute.DateTime;
    role: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.role'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
  };
}

export interface PluginUsersPermissionsRole
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_roles';
  info: {
    description: '';
    displayName: 'Role';
    name: 'role';
    pluralName: 'roles';
    singularName: 'role';
  };
  options: {
    draftAndPublish: false;
  };
  pluginOptions: {
    'content-manager': {
      visible: false;
    };
    'content-type-builder': {
      visible: false;
    };
  };
  attributes: {
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    description: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.role'
    > &
      Schema.Attribute.Private;
    name: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 3;
      }>;
    permissions: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.permission'
    >;
    publishedAt: Schema.Attribute.DateTime;
    type: Schema.Attribute.String & Schema.Attribute.Unique;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    users: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    >;
  };
}

export interface PluginUsersPermissionsUser
  extends Struct.CollectionTypeSchema {
  collectionName: 'up_users';
  info: {
    description: '';
    displayName: 'User';
    name: 'user';
    pluralName: 'users';
    singularName: 'user';
  };
  options: {
    draftAndPublish: false;
  };
  attributes: {
    applicant_id: Schema.Attribute.Relation<
      'oneToOne',
      'api::applicant.applicant'
    >;
    avatar: Schema.Attribute.Media<'images' | 'files' | 'videos' | 'audios'>;
    blocked: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    confirmationToken: Schema.Attribute.String & Schema.Attribute.Private;
    confirmed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    createdAt: Schema.Attribute.DateTime;
    createdBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::eligibility.eligibility'
    >;
    email: Schema.Attribute.Email &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    encrypted_id: Schema.Attribute.Text;
    evaluation_criteria: Schema.Attribute.Relation<
      'oneToMany',
      'api::evaluation-criteria.evaluation-criteria'
    >;
    first_name: Schema.Attribute.Text;
    information_fillouted: Schema.Attribute.Boolean &
      Schema.Attribute.DefaultTo<false>;
    isAdmin: Schema.Attribute.Boolean;
    isApplicant: Schema.Attribute.Boolean;
    jobpostings: Schema.Attribute.Relation<
      'oneToMany',
      'api::jobposting.jobposting'
    >;
    last_name: Schema.Attribute.String;
    locale: Schema.Attribute.String & Schema.Attribute.Private;
    localizations: Schema.Attribute.Relation<
      'oneToMany',
      'plugin::users-permissions.user'
    > &
      Schema.Attribute.Private;
    middle_name: Schema.Attribute.Text;
    no_of_attemps: Schema.Attribute.Integer;
    otp: Schema.Attribute.Text;
    password: Schema.Attribute.Password &
      Schema.Attribute.Private &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 6;
      }>;
    place_of_assignments: Schema.Attribute.Relation<
      'oneToMany',
      'api::place-of-assignment.place-of-assignment'
    >;
    position_delete: Schema.Attribute.Relation<
      'oneToOne',
      'api::postion.postion'
    >;
    postion: Schema.Attribute.Relation<'manyToOne', 'api::postion.postion'>;
    postion_update: Schema.Attribute.Relation<
      'manyToOne',
      'api::postion.postion'
    >;
    projects: Schema.Attribute.Relation<'oneToMany', 'api::project.project'>;
    provider: Schema.Attribute.String;
    publishedAt: Schema.Attribute.DateTime;
    resetPasswordToken: Schema.Attribute.String & Schema.Attribute.Private;
    role: Schema.Attribute.Relation<
      'manyToOne',
      'plugin::users-permissions.role'
    >;
    specific_eligibilities: Schema.Attribute.Relation<
      'oneToMany',
      'api::specific-eligibility.specific-eligibility'
    >;
    updatedAt: Schema.Attribute.DateTime;
    updatedBy: Schema.Attribute.Relation<'oneToOne', 'admin::user'> &
      Schema.Attribute.Private;
    username: Schema.Attribute.String &
      Schema.Attribute.Required &
      Schema.Attribute.Unique &
      Schema.Attribute.SetMinMaxLength<{
        minLength: 3;
      }>;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ContentTypeSchemas {
      'admin::api-token': AdminApiToken;
      'admin::api-token-permission': AdminApiTokenPermission;
      'admin::permission': AdminPermission;
      'admin::role': AdminRole;
      'admin::transfer-token': AdminTransferToken;
      'admin::transfer-token-permission': AdminTransferTokenPermission;
      'admin::user': AdminUser;
      'api::applicant-accomplishment.applicant-accomplishment': ApiApplicantAccomplishmentApplicantAccomplishment;
      'api::applicant-award.applicant-award': ApiApplicantAwardApplicantAward;
      'api::applicant-education.applicant-education': ApiApplicantEducationApplicantEducation;
      'api::applicant-eligibility.applicant-eligibility': ApiApplicantEligibilityApplicantEligibility;
      'api::applicant-examination.applicant-examination': ApiApplicantExaminationApplicantExamination;
      'api::applicant-form.applicant-form': ApiApplicantFormApplicantForm;
      'api::applicant-interview-assessment.applicant-interview-assessment': ApiApplicantInterviewAssessmentApplicantInterviewAssessment;
      'api::applicant-interview.applicant-interview': ApiApplicantInterviewApplicantInterview;
      'api::applicant-summary-profile.applicant-summary-profile': ApiApplicantSummaryProfileApplicantSummaryProfile;
      'api::applicant-training.applicant-training': ApiApplicantTrainingApplicantTraining;
      'api::applicant-work-experience.applicant-work-experience': ApiApplicantWorkExperienceApplicantWorkExperience;
      'api::applicant.applicant': ApiApplicantApplicant;
      'api::application.application': ApiApplicationApplication;
      'api::course.course': ApiCourseCourse;
      'api::custom.custom': ApiCustomCustom;
      'api::eligibility.eligibility': ApiEligibilityEligibility;
      'api::evaluation-criteria.evaluation-criteria': ApiEvaluationCriteriaEvaluationCriteria;
      'api::interviewer.interviewer': ApiInterviewerInterviewer;
      'api::jobposting.jobposting': ApiJobpostingJobposting;
      'api::merged-awards-accomplishment.merged-awards-accomplishment': ApiMergedAwardsAccomplishmentMergedAwardsAccomplishment;
      'api::notification.notification': ApiNotificationNotification;
      'api::place-of-assignment.place-of-assignment': ApiPlaceOfAssignmentPlaceOfAssignment;
      'api::postion.postion': ApiPostionPostion;
      'api::project.project': ApiProjectProject;
      'api::specific-eligibility.specific-eligibility': ApiSpecificEligibilitySpecificEligibility;
      'plugin::content-releases.release': PluginContentReleasesRelease;
      'plugin::content-releases.release-action': PluginContentReleasesReleaseAction;
      'plugin::i18n.locale': PluginI18NLocale;
      'plugin::review-workflows.workflow': PluginReviewWorkflowsWorkflow;
      'plugin::review-workflows.workflow-stage': PluginReviewWorkflowsWorkflowStage;
      'plugin::upload.file': PluginUploadFile;
      'plugin::upload.folder': PluginUploadFolder;
      'plugin::users-permissions.permission': PluginUsersPermissionsPermission;
      'plugin::users-permissions.role': PluginUsersPermissionsRole;
      'plugin::users-permissions.user': PluginUsersPermissionsUser;
    }
  }
}
