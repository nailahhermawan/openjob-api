const Joi = require('joi');
const { ValidationError } = require('../exceptions');

const validate = (schema, data) => {
  const { error } = schema.validate(data, { abortEarly: false });
  if (error) {
    throw new ValidationError(error.details.map((d) => d.message).join('; '));
  }
};

const userRegisterSchema = Joi.object({
  name: Joi.string().max(100).required(),
  email: Joi.string().email().max(100).required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().optional(),
});

const userLoginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

// description & location required (sesuai reviewer)
const companySchema = Joi.object({
  name: Joi.string().max(150).required(),
  description: Joi.string().required(),
  location: Joi.string().max(150).required(),
  website: Joi.string().max(200).optional().allow(''),
});

const categorySchema = Joi.object({
  name: Joi.string().min(1).required(),
});

const jobSchema = Joi.object({
  company_id: Joi.string().optional(),
  category_id: Joi.string().required(),
  title: Joi.string().max(200).required(),
  description: Joi.string().required(),
  location: Joi.string().max(150).optional().allow(''),
  location_city: Joi.string().optional().allow(''),
  location_type: Joi.string().optional().allow(''),
  job_type: Joi.string().optional().allow(''),
  experience_level: Joi.string().optional().allow(''),
  salary_min: Joi.number().integer().optional(),
  salary_max: Joi.number().integer().optional(),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().optional().allow(''),
  type: Joi.string().max(50).optional().allow(''),
}).options({ allowUnknown: true });

const applicationSchema = Joi.object({
  job_id: Joi.string().required(),
  user_id: Joi.string().optional(),
  status: Joi.string().optional(),
  cover_letter: Joi.string().optional().allow(''),
});

const bookmarkSchema = Joi.object({
  job_id: Joi.string().required(),
});

const documentSchema = Joi.object({
  title: Joi.string().max(200).required(),
  url: Joi.string().uri().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

module.exports = {
  validate,
  userRegisterSchema,
  userLoginSchema,
  companySchema,
  categorySchema,
  jobSchema,
  applicationSchema,
  bookmarkSchema,
  documentSchema,
  refreshTokenSchema,
};
