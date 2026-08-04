import type { Schema, Struct } from '@strapi/strapi';

export interface EvaluationEducation extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_educations';
  info: {
    description: '';
    displayName: 'education';
  };
  attributes: {
    attainment_level: Schema.Attribute.String;
    education_percentage: Schema.Attribute.Component<
      'evaluation.education-percentage',
      true
    >;
  };
}

export interface EvaluationEducationPercentage extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_education_percentages';
  info: {
    displayName: 'education percentage';
  };
  attributes: {
    percentage: Schema.Attribute.Decimal;
    qualification: Schema.Attribute.String;
  };
}

export interface EvaluationTraining extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_trainings';
  info: {
    description: '';
    displayName: 'training';
  };
  attributes: {
    classification: Schema.Attribute.Enumeration<
      ['Specialized - Short-term', 'Specialized - Long-term']
    >;
    hours_completed: Schema.Attribute.Integer;
    percentages: Schema.Attribute.Component<
      'evaluation.training-percentage',
      true
    >;
  };
}

export interface EvaluationTrainingPercentage extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_training_percentages';
  info: {
    description: '';
    displayName: 'training-percentage';
  };
  attributes: {
    maxHours: Schema.Attribute.Integer;
    minHours: Schema.Attribute.Integer;
    percentage: Schema.Attribute.Decimal;
    training: Schema.Attribute.String;
  };
}

export interface EvaluationWorkExperience extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_work_experiences';
  info: {
    description: '';
    displayName: 'work experience';
  };
  attributes: {
    experienceBrackets: Schema.Attribute.Component<
      'evaluation.work-experience-percentage',
      true
    >;
    qualification_standard: Schema.Attribute.Integer;
    source: Schema.Attribute.Enumeration<
      ['Government', 'Private', 'New Entrant']
    >;
  };
}

export interface EvaluationWorkExperiencePercentage
  extends Struct.ComponentSchema {
  collectionName: 'components_evaluation_work_experience_percentages';
  info: {
    displayName: 'Work Experience Percentage';
  };
  attributes: {
    percentage: Schema.Attribute.Decimal;
    years: Schema.Attribute.Integer;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'evaluation.education': EvaluationEducation;
      'evaluation.education-percentage': EvaluationEducationPercentage;
      'evaluation.training': EvaluationTraining;
      'evaluation.training-percentage': EvaluationTrainingPercentage;
      'evaluation.work-experience': EvaluationWorkExperience;
      'evaluation.work-experience-percentage': EvaluationWorkExperiencePercentage;
    }
  }
}
