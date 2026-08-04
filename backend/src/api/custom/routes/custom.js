// src/api/custom/routes/custom.js

module.exports = {
  routes: [
    {
      method: "GET",
      path: "/session-status",
      handler: "custom.sessionStatus",
      config: {
        auth: false, // public para magamit kahit walang JWT
      },
    },
    {
      method: "POST",
      path: "/login",
      handler: "custom.login",
      config: {
        auth: false, // public para magamit kahit walang JWT
      },
    },
    {
      method: "POST",
      path: "/check-jwt-expiration",
      handler: "custom.checkJwtExpiration",
    },
    {
      method: "POST",
      path: "/register-email",
      handler: "custom.registerClient", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/register-one-time-password",
      handler: "custom.registerOTP", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/register-username-pass",
      handler: "custom.registerUserandPass", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/get-user-partial-details",
      handler: "custom.getUserPartialDetails",
      config: {
        auth: false, // or true if token is required
      },
    },
    {
      method: "POST",
      path: "/otp-update",
      handler: "custom.UpdateOtp", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/forgot-password-emailer",
      handler: "custom.ForgotPassEmailChecker", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/reset-password",
      handler: "custom.resetPasword", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "POST",
      path: "/verify-mqr",
      handler: "custom.verifyMQR", // This will point to your custom controller function
      config: {
        auth: false,
      },
    },
    {
      method: "GET",
      path: "/get-user",
      handler: "custom.getUser",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/applicants-me",
      handler: "custom.me",
      config: {
        auth: false,
        middlewares: ["api::custom.jwt-cookie"],
      },
    },
    {
      method: "GET",
      path: "/debug-cookie",
      handler: async (ctx) => {
        console.log("Cookies:", ctx.cookies.get("jwt"));
        ctx.send({ cookie: ctx.cookies.get("jwt") });
      },
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/debug-jwt",
      handler: "custom.debugJWT",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-applicant",
      handler: "custom.getMyApplicant",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-educations",
      handler: "custom.getMyEducations",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-work-experiences",
      handler: "custom.getMyWorkExperiences",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-trainings",
      handler: "custom.getMyTrainings",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-awards",
      handler: "custom.getMyAwards",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/my-eligibilities",
      handler: "custom.getMyEligibilities",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-eligibilities",
      handler: "custom.createMyEligibility",
      config: { auth: false },
    },
    {
      method: "DELETE",
      path: "/my-eligibilities/:documentId",
      handler: "custom.deleteMyEligibility",
      config: { auth: false },
    },
    {
      method: "PUT",
      path: "/my-applicant",
      handler: "custom.updateMyApplicant",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/eligibility-titles",
      handler: "custom.getEligibilityTitles",
      config: { auth: false },
    },
    {
      method: "GET",
      path: "/courses",
      handler: "custom.getCourses",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-educations",
      handler: "custom.createMyEducation",
      config: { auth: false },
    },
    {
      method: "DELETE",
      path: "/my-educations/:documentId",
      handler: "custom.deleteMyEducation",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-work-experiences",
      handler: "custom.createMyWorkExperience",
      config: { auth: false },
    },
    {
      method: "DELETE",
      path: "/my-work-experiences/:documentId",
      handler: "custom.deleteMyWorkExperience",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-trainings",
      handler: "custom.createMyTraining",
      config: { auth: false },
    },
    {
      method: "DELETE",
      path: "/my-trainings/:documentId",
      handler: "custom.deleteMyTraining",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-awards",
      handler: "custom.createMyAward",
      config: { auth: false },
    },
    {
      method: "DELETE",
      path: "/my-awards/:documentId",
      handler: "custom.deleteMyAward",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-applications",
      handler: "custom.createMyApplication",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/verify-my-mqr",
      handler: "custom.verifyMyMQR",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/apply-to-job",
      handler: "custom.applyToJob",
      config: { auth: false },
    },
    {
      method: "POST",
      path: "/my-upload",
      handler: "custom.customUpload",
      config: { auth: false },
    },
  ],
};
