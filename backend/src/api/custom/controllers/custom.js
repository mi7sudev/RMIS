"use strict";

const { sanitize } = require("@strapi/utils");
const axios = require("axios");
console.log(sanitize);
const _ = require("lodash");
const jwt = require("jsonwebtoken");

module.exports = {
  async me(ctx) {
    const user = ctx.state.user;

    if (!user) return ctx.unauthorized("Not authenticated");

    const applicant = await strapi.db
      .query("api::applicant.applicant")
      .findOne({
        where: { documentId: user.documentId },
        populate: "*",
      });

    return ctx.send(applicant);
  },
  async getUser(ctx) {
    try {
      // 🔐 Extract JWT from cookie or Authorization header
      let token = ctx.cookies.get("jwt");

      if (!token) {
        const authHeader = ctx.request.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
          token = authHeader.substring(7);
        }
      }

      if (!token) {
        return ctx.unauthorized("No authentication token provided");
      }

      // 🔍 Verify and decode JWT
      let decoded;
      try {
        decoded = await strapi
          .service("plugin::users-permissions.jwt")
          .verify(token);
      } catch (err) {
        console.error("JWT verification failed:", err);
        return ctx.unauthorized("Invalid or expired token");
      }

      const userId = decoded.id;
      if (!userId) {
        return ctx.unauthorized("Invalid token payload");
      }

      // ✅ Fetch user data using authenticated user ID
      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        {
          populate: {
            applicant_id: {
              populate: {
                applicant_eligibilities: {
                  populate: "*",
                },
              },
            },
          },
        }
      );

      if (!user) {
        return ctx.notFound("User not found");
      }

      ctx.body = user;
    } catch (error) {
      console.error("Error fetching user:", error);
      ctx.internalServerError("Something went wrong");
    }
  },
  async login(ctx) {
    try {
      const { identifier, password } = ctx.request.body;

      if (!identifier || !password) {
        return ctx.badRequest("Email/username and password are required.");
      }

      // 🔍 Hanapin user (username OR email)
      const user = await strapi.db
        .query("plugin::users-permissions.user")
        .findOne({
          where: {
            $or: [
              { username: identifier.toLowerCase() },
              { email: identifier.toLowerCase() },
            ],
          },
        });

      if (!user) {
        return ctx.unauthorized("User not found.");
      }

      // 🔑 Validate password
      const validPassword = await strapi
        .service("plugin::users-permissions.user")
        .validatePassword(password, user.password);

      if (!validPassword) {
        return ctx.unauthorized("Invalid password.");
      }

      // 🪙 Generate JWT
      const token = await strapi
        .service("plugin::users-permissions.jwt")
        .issue({ id: user.id });

      ctx.cookies.set("jwt", token, {
        httpOnly: true,
        secure: false, // ❗disable https-only for localhost
        sameSite: "Lax",
        maxAge: 1000 * 60 * 60 * 2,
      });

      console.log(token);

      // ✅ Return only user info (without JWT)
      return ctx.send({
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          documentId: user.documentId,
          information_fillouted: user.information_fillouted,
        },
      });
    } catch (error) {
      console.error("🚨 Login error:", error);
      return ctx.internalServerError("An error occurred during login.");
    }
  },
  async ForgotPassEmailChecker(ctx) {
    const crypto = require("crypto");
    const axios = require("axios");
    const ShortUniqueId = require("short-unique-id");
    const uid = new ShortUniqueId({ length: 6 });

    const secretKey =
      "2f59e0eb96cdc2d8c3d1ef9f58ec7ee9e61e6bcc8284d85a5dc6b9c4ad35ebbe62c5aa562d695e16464a33bf74469931035ed32cbea3add20ba1ec67ba921664423691a289d7542854cd3ad98353b8ec202636b60f84f3a75a18f72c029b4a35ee23603787d47e56354c662546910bdfa8d3b265ff57f1f3745b4379a1f24c5a"; // Use env var in production
    const encrypt = (text, secret) => {
      const iv = crypto.randomBytes(16);
      const key = crypto
        .createHash("sha256")
        .update(String(secret))
        .digest("base64")
        .substr(0, 32);
      const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
      let encrypted = cipher.update(text, "utf8", "hex");
      encrypted += cipher.final("hex");
      return iv.toString("hex") + ":" + encrypted;
    };

    const { email } = ctx.request.body;

    if (!email) {
      return ctx.badRequest(null, "Missing email field");
    }

    try {
      const users = await strapi.entityService.findMany(
        "plugin::users-permissions.user",
        {
          filters: { email },
        }
      );

      if (!users || users.length === 0) {
        return ctx.badRequest(null, "Email not found");
      }

      const user = users[0];

      const otp = uid.rnd();
      const encryptedId = encrypt(user.id.toString(), secretKey);

      // Update user with new OTP (optional: can also add expiry timestamp)
      await strapi.entityService.update(
        "plugin::users-permissions.user",
        user.id,
        {
          data: {
            otp,
            encrypted_id: encryptedId,
          },
        }
      );

      // Send reset email
      const resetLink = `https://recruitment.bakalmirdc.site/#/reset-password/${encryptedId}mirdc?${user.id}`;

      const response = await axios.post(
        "http://10.10.120.43:3232/sendMail",
        {
          from: "DOST-RMIS",
          to: email,
          subject: "RMIS - Password Reset Request",
          system: "RMIS",
          message: `
          <div style="font-family: Arial, sans-serif; text-align: left; max-width: 600px; margin: 0 auto;">
            <p>You are receiving this because you (or someone else) have requested to reset the password for your MIRDC-RMIS account.</p>
            <p>Please click the button below to reset your password:</p>
            <div style="text-align: center; margin: 20px 0;">
              <a href="${resetLink}"
                 style="background-color: #007bff; color: #ffffff; padding: 15px 30px; text-decoration: none;
                 font-size: 16px; border-radius: 5px; display: inline-block; font-weight: bold;">
                RESET PASSWORD
              </a>
            </div>
            <p>If you did not request this, please ignore this email. Your password will remain unchanged.</p>
            <p>For support, contact <a href="mailto:fadagss@mirdc.dost.gov.ph">fadagss@mirdc.dost.gov.ph</a>.</p>
            <p><strong>Best regards,</strong><br>DOST-MIRDC</p>
          </div>
        `,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: "Bearer YOUR_MAIL_API_TOKEN",
          },
        }
      );

      console.log("Reset email sent to:", email);
      return ctx.send({ message: "Password reset email sent successfully." });
    } catch (err) {
      console.error(
        "Error creating user or sending email:",
        err.response ? err.response.data : err.message
      );
      return ctx.badRequest(null, err);
    }
  },

  async registerClient(ctx) {
    const crypto = require("crypto");
    const axios = require("axios");
    const _ = require("lodash");

    // Random OTP
    const ShortUniqueId = require("short-unique-id");
    const uid = new ShortUniqueId({ length: 6 });
    const otp = uid.rnd();

    console.log("Generated OTP:", otp);
    const secretKey =
      "2f59e0eb96cdc2d8c3d1ef9f58ec7ee9e61e6bcc8284d85a5dc6b9c4ad35ebbe62c5aa562d695e16464a33bf74469931035ed32cbea3add20ba1ec67ba921664423691a289d7542854cd3ad98353b8ec202636b60f84f3a75a18f72c029b4a35ee23603787d47e56354c662546910bdfa8d3b265ff57f1f3745b4379a1f24c5a"; // Keep this secure and in environment variables

    const encrypt = (text, secretKey) => {
      const iv = crypto.randomBytes(16);
      const key = crypto
        .createHash("sha256")
        .update(String(secretKey))
        .digest("base64")
        .substr(0, 32);
      const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
      let encrypted = cipher.update(text, "utf8", "hex");
      encrypted += cipher.final("hex");
      return iv.toString("hex") + ":" + encrypted;
    };

    const params = {
      ..._.omit(ctx.request.body, [
        "confirmed",
        "confirmationToken",
        "resetPasswordToken",
      ]),
      provider: "local",
    };

    if (!params.email) {
      return ctx.badRequest(null, "Missing required fields");
    }

    try {
      const existingUser = await strapi.entityService.findMany(
        "plugin::users-permissions.user",
        {
          filters: { email: params.email },
        }
      );

      if (existingUser && existingUser.length > 0) {
        return ctx.badRequest(null, "Email already exists");
      }

      const user =
        await strapi.plugins["users-permissions"].services.user.add(params);

      const sanitizedUser = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        user.id,
        { populate: "*" }
      );

      const encryptedId = encrypt(sanitizedUser.id.toString(), secretKey);

      const updatedUser = await strapi.entityService.update(
        "plugin::users-permissions.user",
        sanitizedUser.id,
        {
          data: {
            encrypted_id: encryptedId,
            otp: otp,
          },
        }
      );

      const response = await axios.post(
        "http://10.10.120.43:3232/sendMail",
        {
          from: "DOST-RMIS",
          to: updatedUser.email,
          subject: "RMIS-Registration",
          system: "RMIS",
          message: `
            <div style="font-family: Arial, sans-serif; text-align: left; max-width: 600px; margin: 0 auto;">
              <p>You are receiving this because you have an MIRDC-RMIS account associated with this email address.</p>
              <p>Please click the link below to verify your email address.</p>
              <div style="text-align: center; margin: 20px 0;">
                <a href="https://recruitment.bakalmirdc.site/#/user-registration/${updatedUser.encrypted_id}" 
                   style="background-color: #007bff; color: #ffffff; padding: 15px 30px; text-decoration: none; 
                   font-size: 16px; border-radius: 5px; display: inline-block; font-weight: bold;">
                  VERIFY EMAIL ADDRESS
                </a>
              </div>
              <p>If the link does not work, please copy and paste the URL below in your browser or retype it.</p>
              <p><a href="https://recruitment.bakalmirdc.site/#/user-registration/${updatedUser.encrypted_id}">https://recruitment.bakalmirdc.site/#/user-registration/${updatedUser.encrypted_id}</a></p>
              <p>If you encounter any issues or have any questions, please feel free to contact us at 
                <a href="mailto:fadagss@mirdc.dost.gov.ph">fadagss@mirdc.dost.gov.ph</a>. 
                Local: FAD 8837-0431 to 38 local 440/441
              </p>
              <p>Thank you.</p>
              <p><strong>Best regards,</strong><br>DOST-MIRDC</p>
            </div>
          `,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "Bearer e36af58cf8bceb715bf7dabc4629d317329810d6fe2857a5079d30b9d15c744f5211f6938642c52a5f8e4dc0ac869a9ee7ed5307a44d5a4c1e8fa7a07b3ea687de73be9b53d7c973345f37dd6a4a0cb6afb7df6abd8acbea5c21ce7d29b0996978b0c6192ad25b75363c1031ad9ceb9e65694b2783c48074f6ea672a16f306ad",
          },
        }
      );

      console.log("Email sent to:", updatedUser.email);
      console.log("Response:", response.data);

      return ctx.send({ user: updatedUser });
    } catch (err) {
      console.error(
        "Error creating user or sending email:",
        err.response ? err.response.data : err.message
      );
      return ctx.badRequest(null, err);
    }
  },
  // /api/session-status
  async sessionStatus(ctx) {
    console.log(ctx.request);

    try {
      const token = ctx.cookies.get("jwt");
      console.log("token", token);
      if (!token) return ctx.send({ active: false });

      const decoded = strapi
        .service("plugin::users-permissions.jwt")
        .verify(token);
      const currentTime = Math.floor(Date.now() / 1000);

      const isExpired = decoded.exp <= currentTime;
      return ctx.send({ active: !isExpired });
    } catch (err) {
      return ctx.send({ active: false });
    }
  },

  async checkJwtExpiration(ctx) {
    const token = ctx.request.body.token; // Get the token from the request body
    if (!token) {
      return ctx.send({ error: "Token not provided" }, 400);
    }

    try {
      const decodedToken = jwt.decode(token);
      if (!decodedToken) {
        return ctx.send({ error: "Invalid token" }, 400);
      }

      const exp = decodedToken.exp;
      const currentTime = Math.floor(Date.now() / 1000);

      const isExpired = currentTime >= exp;

      // Format the timestamps to mm/dd/yyyy hh:mm:ss
      const formatDate = (timestamp) => {
        const date = new Date(timestamp * 1000); // Convert from seconds to milliseconds
        const mm = String(date.getMonth() + 1).padStart(2, "0"); // Months are zero-based
        const dd = String(date.getDate()).padStart(2, "0");
        const yyyy = date.getFullYear();
        const hh = String(date.getHours()).padStart(2, "0");
        const min = String(date.getMinutes()).padStart(2, "0");
        const ss = String(date.getSeconds()).padStart(2, "0");
        return `<span class="math-inline">\{mm\}/</span>{dd}/${yyyy} <span class="math-inline">\{hh\}\:</span>{min}:${ss}`;
      };

      const formattedExp = formatDate(exp);
      const formattedCurrentTime = formatDate(currentTime);

      return ctx.send({
        expired: isExpired,
        exp: formattedExp,
        currentTime: formattedCurrentTime,
      });
    } catch (error) {
      console.error("Error decoding token:", error);
      return ctx.send({ error: "Failed to decode token" }, 500);
    }
  },
  async UpdateOtp(ctx) {
    console.log("📥 Incoming request body:", ctx.request.body);

    const { id } = ctx.request.body.data;
    if (!id) {
      console.error("🚨 Missing user ID in request.");
      return ctx.badRequest("User ID is required.");
    }

    const ShortUniqueId = require("short-unique-id");
    const uid = new ShortUniqueId({ length: 6 });
    const otp = uid.rnd();

    console.log("🔐 New OTP generated:", otp);

    try {
      const sanitizedUser = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        id,
        { populate: "*" }
      );

      if (!sanitizedUser) {
        console.error("❌ User not found with ID:", id);
        return ctx.notFound("User not found.");
      }

      const updatedUser = await strapi.entityService.update(
        "plugin::users-permissions.user",
        id,
        {
          data: {
            otp: otp,
            no_of_attemps: 3,
          },
        }
      );

      console.log("✅ User updated successfully:", updatedUser);

      return ctx.send({
        message: "OTP updated successfully",
        otp: otp, // optionally return the OTP
        user: updatedUser,
      });
    } catch (error) {
      console.error("🚨 Error updating user:", error);
      return ctx.internalServerError(
        "An error occurred while updating the user."
      );
    }
  },
  async registerUserandPass(ctx) {
    console.log("📥 Incoming request body:", ctx.request.body);

    const {
      docId,
      username,
      password: pass,
      otp: otpbooy,
      id,
    } = ctx.request.body.data;

    if (!id) {
      console.error("🚨 Missing user ID in request.");
      return ctx.badRequest("User ID is required.");
    }

    const ShortUniqueId = require("short-unique-id");
    const uid = new ShortUniqueId({ length: 6 });
    const otp = uid.rnd();

    console.log("🔐 New OTP generated:", otp);

    try {
      const sanitizedUser = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        id,
        { populate: "*" }
      );

      console.log("👤 Retrieved user:", sanitizedUser);

      if (!sanitizedUser) {
        console.error("❌ User not found with ID:", id);
        return ctx.notFound("User not found.");
      }

      if (otpbooy === sanitizedUser.otp) {
        console.log("✅ OTP verification successful.");

        // 🔍 Check if username already exists (exclude current user)
        const existingUser = await strapi.db
          .query("plugin::users-permissions.user")
          .findOne({
            where: {
              username: username,
              id: { $ne: id }, // exclude current user ID
            },
          });

        if (existingUser) {
          console.error("❌ Username already taken:", username);
          return ctx.send(
            {
              success: false,
              message:
                "Registration Failed.This username is already taken.Please use other username",
            },
            400 // HTTP Bad Request
          );
        }
        // ✅ Proceed with update
        const updatedUser = await strapi.entityService.update(
          "plugin::users-permissions.user",
          id,
          {
            data: {
              username: username,
              password: pass,
              otp: otp,
            },
          }
        );

        console.log("✅ User updated successfully:", updatedUser);

        return ctx.send({
          message: "User updated successfully",
          user: updatedUser,
        });
      } else {
        console.error("❌ OTP verification failed.");
        return ctx.badRequest("Invalid OTP. Please try again.");
      }
    } catch (error) {
      console.error("🚨 Error updating user:", error);
      return ctx.internalServerError(
        "An error occurred while updating the user."
      );
    }
  },

  async registerOTP(ctx) {
    console.log("📥 Incoming request body:", ctx.request.body);

    try {
      const { email, otp: otpbody } = ctx.request.body.data;

      if (!email || !otpbody) {
        console.error("🚨 Missing email or OTP in request.");
        return ctx.badRequest("Email and OTP are required.");
      }

      const response = await axios.post(
        "http://10.10.120.43:3232/sendMail",
        {
          from: "DOST-RMIS",
          to: email,
          subject: "RMIS One-Time Password",
          system: "RMIS-One-Time-Password",
          message: `
            <div style="font-family: Arial, sans-serif; text-align: left; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">One-Time Password (OTP)</h2>
              <p>Dear User,</p>
              <p>Your OTP for RMIS is:</p>
              <p style="font-size: 24px; font-weight: bold; color: #007bff;">${otpbody}</p>
              <p>Please use this OTP to complete your verification process. This code is valid for a limited time only.</p>
              <p>If you encounter any issues or have any questions, please feel free to contact us at 
                <a href="mailto:fadagss@mirdc.dost.gov.ph">fadagss@mirdc.dost.gov.ph</a>.
                <br />Local: FAD 8837-0431 to 38 local 440/441
              </p>
              <p>Thank you.</p>
              <p><strong>Best regards,</strong><br>DOST-MIRDC</p>
            </div>
          `,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              "Bearer e36af58cf8bceb715bf7dabc4629d317329810d6fe2857a5079d30b9d15c744f5211f6938642c52a5f8e4dc0ac869a9ee7ed5307a44d5a4c1e8fa7a07b3ea687de73be9b53d7c973345f37dd6a4a0cb6afb7df6abd8acbea5c21ce7d29b0996978b0c6192ad25b75363c1031ad9ceb9e65694b2783c48074f6ea672a16f306ad",
          },
        }
      );

      console.log("✅ Email sent successfully:", response.data);

      return ctx.send({
        message: "OTP email has been sent successfully .",
        data: response.data,
      });
    } catch (error) {
      console.error("🚨 Failed to send OTP email:", error.message);

      return ctx.internalServerError(
        "An error occurred while sending the OTP email."
      );
    }
  },
  async resetPasword(ctx) {
    console.log("📥 Incoming request body:", ctx.request.body);

    const { password: pass, id, otp: providedOtp } = ctx.request.body.data;

    if (!id || !pass || !providedOtp) {
      console.error("🚨 Missing required fields.");
      return ctx.badRequest("User ID, password, and OTP are required.");
    }

    try {
      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        id,
        { populate: ["*"] }
      );

      if (!user) {
        console.error("❌ User not found with ID:", id);
        return ctx.notFound("User not found.");
      }

      if (user.otp !== providedOtp) {
        console.error("❌ Invalid OTP provided.");
        return ctx.badRequest("Invalid OTP.");
      }

      // 🔄 Generate a new OTP
      const ShortUniqueId = require("short-unique-id");
      const uid = new ShortUniqueId({ length: 6 });
      const newOtp = uid.rnd();

      const updatedUser = await strapi.entityService.update(
        "plugin::users-permissions.user",
        id,
        {
          data: {
            password: pass,
            otp: newOtp, // ✅ Replace the old OTP with a new one
          },
        }
      );

      console.log("✅ Password updated, new OTP generated:", newOtp);

      return ctx.send({
        message: "Password updated successfully. New OTP has been generated.",
        user: updatedUser,
      });
    } catch (error) {
      console.error("🚨 Error during password reset:", error);
      return ctx.internalServerError(
        "An error occurred while resetting the password."
      );
    }
  },

  async getUserPartialDetails(ctx) {
    try {
      const token = ctx.request.headers.authorization?.replace("Bearer ", "");
      if (!token) return ctx.unauthorized("Missing token");

      const { data } = ctx.request.body;
      const docId = data?.docId;
      console.log(docId);
      if (!docId) return ctx.badRequest("Missing docId");

      // Fetch user data by ID
      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        docId,
        { populate: "*" }
      );

      if (!user) return ctx.notFound("User not found");

      // You can fetch applicant data if it's from another model, for example:
      // const applicant = await strapi.entityService.findMany('api::applicant.applicant', {
      //   filters: { user: docId },
      //   populate: '*'
      // });

      ctx.send({
        data: {
          user, // returning the full user object
          applicant: null, // Replace this with actual applicant logic if needed
        },
        meta: {},
      });
    } catch (err) {
      console.error(err);
      ctx.internalServerError("Server error");
    }
  },

  //VERIFY MQR
  async verifyMQR(ctx) {
    const { applicant_document_id, job_posting_document_id } = ctx.request.body;

    if (!applicant_document_id || !job_posting_document_id) {
      return ctx.badRequest(
        "Missing applicant_document_id or job_posting_document_id"
      );
    }

    try {
      // Fetch applicant by documentId
      const applicantResults = await strapi.entityService.findMany(
        "api::applicant.applicant",
        {
          filters: { documentId: applicant_document_id },
          populate: {
            applicant_educations: true,
            applicant_work_experiences: true,
            applicant_trainings: true,
            specific_eligibilities: {
              populate: ["eligibility"],
            },
          },
        }
      );

      // Fetch job posting by documentId
      const jobPostingResults = await strapi.entityService.findMany(
        "api::jobposting.jobposting",
        {
          filters: { documentId: job_posting_document_id },
          populate: {
            postions: true,
          },
        }
      );

      console.log("jobPostingResults", jobPostingResults);

      const applicant = applicantResults[0];
      const jobPosting = jobPostingResults[0];

      // Utility function to extract number from text like "One (1)" or "10"

      function extractNumber(text) {
        const match = text?.match(/\((\d+)\)/) || text?.match(/\d+/);
        return match ? parseInt(match[1] || match[0]) : 0;
      }

      const trainingNumbers = jobPosting.postions.map((pos) =>
        extractNumber(pos.csc_training_requirements)
      );
      console.log("trainingNumbers", trainingNumbers);

      if (!applicant) return ctx.notFound("Applicant not found");
      if (!jobPosting) return ctx.notFound("Job posting not found");

      const positions = jobPosting?.postions || [];
      const applicantEducations = applicant?.csc_education || [];
      console.log("applicantEducations", applicantEducations);
      const targetPosition = positions[0];

      if (!targetPosition || !targetPosition.csc_education) {
        return ctx.badRequest("Missing education in job posting");
      }

      // Handle eligibility being N/A
      // const eligibilityText = targetPosition.csc_eligibility_group || '';
      // let skipEligibilityCheck = false;

      // if (eligibilityText.trim().toLowerCase() === 'n/a' || eligibilityText.trim() === '') {
      //   skipEligibilityCheck = true;
      // }
      const normalizeText = (text) => {
        // 🛡️ Handle null, undefined, or non-string values safely
        if (!text) return "";

        // 🔠 Convert to lowercase and clean up
        const normalized = text
          .toString()
          .toLowerCase()
          .replace(/[^a-z0-9 ]/gi, " ")
          .replace(/\s+/g, " ")
          .trim();

        // ⚙️ Treat "n/a" as automatically meeting requirements
        if (normalized === "n a" || normalized === "n/a") {
          return "meet";
        }

        return normalized;
      };

      // -------------------
      // Education Matching
      const genericWords = new Set([
        "bachelor",
        "bachelors",
        "degree",
        "of",
        "in",
        "arts",
        "major",
        "minor",
        "course",
        "program",
        "career",
        "service",
        "to",
        "the",
      ]);

      const tokenize = (text) =>
        normalizeText(text)
          .split(" ")
          .filter((word) => word && !genericWords.has(word));

      const requiredEducationWords = tokenize(targetPosition.csc_education);
      console.log("requiredEducationWords", requiredEducationWords);

      let educationMatch = false;
      let combinedWords = [];

      for (const edu of applicantEducations) {
        const courseWords = tokenize(edu.course || "");
        combinedWords = combinedWords.concat(courseWords);
      }

      console.log("combinedWords:", combinedWords);

      const matchCount = requiredEducationWords.filter((word) =>
        combinedWords.includes(word)
      ).length;

      // ✅ Rule 1: At least 2 relevant words match
      if (matchCount >= 2) {
        educationMatch = true;
      }

      // ✅ Rule 2: If "relevant" is one of the required words → automatic true
      if (requiredEducationWords.includes("relevant")) {
        educationMatch = true;
      }

      // (Optional) Rule 3: bachelor + at least 1 relevant match
      const hasBachelor = applicantEducations.some((edu) =>
        normalizeText(edu.course || "").includes("bachelor")
      );
      if (hasBachelor && matchCount >= 1) {
        educationMatch = true;
      }

      console.log("educationMatch:", educationMatch);

      // -------------------
      // Eligibility Matching
      // -------------------

      const requiredEligibilityWords = tokenize(
        targetPosition.csc_eligibility_group
      );
      console.log("requiredEligibilityWords", requiredEligibilityWords);

      const allApplicantEligibilities = Array.isArray(
        applicant.specific_eligibilities
      )
        ? applicant.specific_eligibilities.flatMap((e) => {
            const main = normalizeText(e.eligibility?.name || "");
            const specific = normalizeText(e.name || "");
            return [main, specific];
          })
        : [];

      console.log("allApplicantEligibilities", allApplicantEligibilities);

      // Generic/common words to ignore
      const genericEligibilityWords = new Set([
        "career",
        "service",
        "eligibility",
        "second",
        "level",
      ]);
      console.log(genericEligibilityWords);

      // Remove generic words from required list
      let filteredRequiredEligibilityWords = requiredEligibilityWords.filter(
        (word) => !genericEligibilityWords.has(word)
      );

      // If "professional" is present, remove redundant terms
      if (filteredRequiredEligibilityWords.includes("professional")) {
        filteredRequiredEligibilityWords =
          filteredRequiredEligibilityWords.filter(
            (word) => !["r", "a", "ra", "1080"].includes(word)
          );
      }
      console.log(filteredRequiredEligibilityWords);

      // Normalize applicant eligibility entries
      const normalizedEligibilities = allApplicantEligibilities.map((e) =>
        e.toLowerCase().replace(/\br\s*a\b/g, "ra")
      );

      console.log(normalizedEligibilities);

      // Combine all tokens from all eligibilities
      const allTokens = new Set(
        normalizedEligibilities.flatMap((e) => tokenize(e))
      );
      console.log(allTokens);

      // ✅ Check if all required tokens are present somewhere
      const containsAllRequired = filteredRequiredEligibilityWords.every(
        (req) => allTokens.has(req)
      );

      // -------------------
      // Handle N/A or Empty
      // -------------------
      const eligibilityText = targetPosition.csc_eligibility_group || "";
      let eligibilityResult = "Does not meet the requirements";

      // If "N/A" or empty → automatically meets the requirements
      if (
        eligibilityText.trim().toLowerCase() === "n/a" ||
        eligibilityText.trim() === ""
      ) {
        eligibilityResult = "Meets the requirements";
      } else {
        // Otherwise, use the matching logic
        eligibilityResult = containsAllRequired
          ? "Meets the requirements"
          : "Does not meet the requirements";
      }

      console.log("eligibilityResult", eligibilityResult);

      // -------------------
      // Work Experience
      // -------------------

      const allApplicantExperiences = Array.isArray(
        applicant.applicant_work_experiences
      )
        ? applicant.applicant_work_experiences.flatMap((exp) => {
            const years =
              exp.year_decimal != null ? exp.year_decimal.toString() : "";
            return [years];
          })
        : [];

      const applicant_work_experiences = allApplicantExperiences.map(
        (year) => ({
          year_decimal: parseFloat(year),
        })
      );

      console.log("applicant_work_experiences", applicant_work_experiences);

      const workNumbers = jobPosting.postions.map((pos) =>
        extractNumber(pos.csc_work_experience)
      );

      console.log("Work Expe Numbers:", workNumbers);

      // Example extracted experience requirement from job posting
      const required_experience = workNumbers; // assume you got this using extractNumber()

      // Sum all year_decimal values
      const total_experience = applicant_work_experiences.reduce((sum, exp) => {
        return sum + (exp.year_decimal || 0);
      }, 0);

      // Check if applicant meets the requirement
      const experienceResult =
        total_experience >= required_experience
          ? "Meets the requirements"
          : "Does not meet the requirements";

      console.log(`Total Experience: ${total_experience.toFixed(2)} years`);
      console.log(`Result: ${experienceResult}`);

      // -------------------
      // Trainings
      // -------------------

      const allApplicantTrainings = Array.isArray(applicant.applicant_trainings)
        ? applicant.applicant_trainings.flatMap((training) => {
            const hours =
              training.hour_decimal != null
                ? training.hour_decimal.toString()
                : "";
            return [hours];
          })
        : [];

      // Step 2: Convert back to objects with hour_decimal
      const applicant_trainings = allApplicantTrainings.map((hour) => ({
        hour_decimal: parseFloat(hour),
      }));

      console.log("applicant_trainings", applicant_trainings);

      // Step 3: Set required training duration (in hours)
      const required_training_hours = trainingNumbers;

      console.log("required_training_hours", required_training_hours);

      // Step 4: Sum all training hours
      const total_training_hours = applicant_trainings.reduce(
        (sum, training) => {
          return sum + (training.hour_decimal || 0);
        },
        0
      );

      // Step 5: Check if applicant meets the training requirement
      const trainingResult =
        total_training_hours >= required_training_hours
          ? "Meets the requirements"
          : "Does not meet the requirements";

      // Output
      console.log(
        `Total Training Hours: ${total_training_hours.toFixed(2)} hours`
      );
      console.log(`Result: ${trainingResult}`);

      // Final result
      const mqr_results = {
        workexperience: experienceResult,
        training: trainingResult,
        education: educationMatch
          ? "Meets the requirements"
          : "Does NOT meet the requirements",
        eligibility: eligibilityResult,
      };

      console.log("mqr_results", mqr_results);

      // Build and return result
      const result = {
        applicant,
        job_posting: jobPosting,
        mqr_results: {
          workexperience: experienceResult,
          training: trainingResult,
          education: educationMatch
            ? "Meets the requirements"
            : "Does NOT meet the requirements",
          eligibility: eligibilityResult,
        },
      };

      ctx.send(result);
    } catch (error) {
      console.error("Error fetching or processing data:", error);
      ctx.internalServerError(
        "Failed to verify minimum qualification requirements"
      );
    }
  },

  // JWT Debug Endpoint - Test JWT authentication
  async debugJWT(ctx) {
    try {
      // Extract JWT from cookie or Authorization header
      let token = ctx.cookies.get("jwt");

      if (!token) {
        const authHeader = ctx.request.headers.authorization;
        if (authHeader && authHeader.startsWith("Bearer ")) {
          token = authHeader.substring(7);
        }
      }

      if (!token) {
        return ctx.send({
          authenticated: false,
          message: "No JWT token found",
          cookie: ctx.cookies.get("jwt"),
          headers: ctx.request.headers.authorization,
        });
      }

      // Verify JWT
      let decoded;
      try {
        decoded = await strapi
          .service("plugin::users-permissions.jwt")
          .verify(token);
      } catch (err) {
        return ctx.send({
          authenticated: false,
          message: "Invalid or expired token",
          error: err.message,
          token: token.substring(0, 20) + "...",
        });
      }

      // Fetch user info
      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        decoded.id,
        {
          fields: ["id", "username", "email", "documentId"],
        }
      );

      return ctx.send({
        authenticated: true,
        message: "JWT is valid",
        token_preview: token.substring(0, 20) + "...",
        decoded: {
          id: decoded.id,
          iat: new Date(decoded.iat * 1000).toISOString(),
          exp: new Date(decoded.exp * 1000).toISOString(),
        },
        user: user,
        cookie_set: !!ctx.cookies.get("jwt"),
      });
    } catch (error) {
      console.error("Debug JWT error:", error);
      return ctx.internalServerError("Error debugging JWT");
    }
  },

  // 🔐 Get authenticated user's applicant data
  async getMyApplicant(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      // Fetch user with applicant data
      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        {
          populate: {
            applicant_id: {
              populate: "*",
            },
          },
        }
      );

      if (!user?.applicant_id) {
        return ctx.notFound("Applicant data not found");
      }

      ctx.body = { data: user.applicant_id };
    } catch (error) {
      console.error("Error fetching applicant:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Get authenticated user's applicant educations
  async getMyEducations(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.send({ data: [] });
      }

      const educations = await strapi.entityService.findMany(
        "api::applicant-education.applicant-education",
        {
          filters: {
            applicant_id: { documentId: user.applicant_id.documentId },
          },
          populate: "*",
        }
      );

      ctx.body = { data: educations };
    } catch (error) {
      console.error("Error fetching educations:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Get authenticated user's work experiences
  async getMyWorkExperiences(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.send({ data: [] });
      }

      const experiences = await strapi.entityService.findMany(
        "api::applicant-work-experience.applicant-work-experience",
        {
          filters: {
            applicant_id: { documentId: user.applicant_id.documentId },
          },
          populate: "*",
        }
      );

      ctx.body = { data: experiences };
    } catch (error) {
      console.error("Error fetching work experiences:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Get authenticated user's trainings
  async getMyTrainings(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.send({ data: [] });
      }

      const trainings = await strapi.entityService.findMany(
        "api::applicant-training.applicant-training",
        {
          filters: {
            applicant_id: { documentId: user.applicant_id.documentId },
          },
          populate: "*",
        }
      );

      ctx.body = { data: trainings };
    } catch (error) {
      console.error("Error fetching trainings:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Get authenticated user's awards
  async getMyAwards(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.send({ data: [] });
      }

      const awards = await strapi.entityService.findMany(
        "api::applicant-award.applicant-award",
        {
          filters: { applicant: { documentId: user.applicant_id.documentId } },
          populate: "*",
        }
      );

      ctx.body = { data: awards };
    } catch (error) {
      console.error("Error fetching awards:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Update authenticated user's applicant data
  async updateMyApplicant(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.id) {
        return ctx.notFound("Applicant not found");
      }

      const updateData = ctx.request.body.data || ctx.request.body;

      const updatedApplicant = await strapi.entityService.update(
        "api::applicant.applicant",
        user.applicant_id.id,
        {
          data: updateData,
        }
      );

      ctx.body = { data: updatedApplicant };
    } catch (error) {
      console.error("❌ Error updating applicant:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create eligibility for authenticated user
  async createMyEligibility(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      // Create the eligibility
      const newEligibility = await strapi.entityService.create(
        "api::applicant-eligibility.applicant-eligibility",
        {
          data: {
            ...requestData,
            applicant: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      // Update applicant with the specific eligibility connection if provided
      if (requestData.specific_eligibilities?.connect) {
        await strapi.entityService.update(
          "api::applicant.applicant",
          user.applicant_id.id,
          {
            data: {
              specific_eligibilities: requestData.specific_eligibilities,
            },
          }
        );
      }

      ctx.body = { data: newEligibility };
    } catch (error) {
      console.error("❌ Error creating eligibility:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Delete eligibility for authenticated user
  async deleteMyEligibility(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const { documentId } = ctx.params;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      // Find the eligibility and verify it belongs to the user
      const eligibilities = await strapi.entityService.findMany(
        "api::applicant-eligibility.applicant-eligibility",
        {
          filters: {
            documentId: documentId,
            applicant: { documentId: user.applicant_id.documentId },
          },
        }
      );

      if (!eligibilities || eligibilities.length === 0) {
        return ctx.notFound("Eligibility not found or unauthorized");
      }

      const eligibility = eligibilities[0];

      // Delete the eligibility
      await strapi.entityService.delete(
        "api::applicant-eligibility.applicant-eligibility",
        eligibility.id
      );

      ctx.status = 204;
    } catch (error) {
      console.error("❌ Error deleting eligibility:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 📚 Get eligibility titles (public reference data - no auth required)
  async getEligibilityTitles(ctx) {
    try {
      const titles = await strapi.entityService.findMany(
        "api::specific-eligibility.specific-eligibility",
        {
          fields: ["id", "name", "documentId"],
        }
      );
      ctx.body = { data: titles };
    } catch (error) {
      console.error("❌ Error fetching eligibility titles:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 📚 Get courses (public reference data - no auth required)
  async getCourses(ctx) {
    try {
      const { page = 1, pageSize = 100 } = ctx.query;

      const courses = await strapi.entityService.findMany(
        "api::course.course",
        {
          populate: "*",
          start: (page - 1) * pageSize,
          limit: pageSize,
        }
      );

      const total = await strapi.entityService.count("api::course.course");

      ctx.body = {
        data: courses,
        meta: {
          pagination: {
            page: parseInt(page),
            pageSize: parseInt(pageSize),
            pageCount: Math.ceil(total / pageSize),
            total: total,
          },
        },
      };
    } catch (error) {
      console.error("❌ Error fetching courses:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Delete education for authenticated user
  async deleteMyEducation(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const { documentId } = ctx.params;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const educations = await strapi.entityService.findMany(
        "api::applicant-education.applicant-education",
        {
          filters: {
            documentId: documentId,
            applicant_id: { documentId: user.applicant_id.documentId },
          },
        }
      );

      if (!educations || educations.length === 0) {
        return ctx.notFound("Education not found or unauthorized");
      }

      await strapi.entityService.delete(
        "api::applicant-education.applicant-education",
        educations[0].id
      );

      ctx.status = 204;
    } catch (error) {
      console.error("❌ Error deleting education:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create education for authenticated user
  async createMyEducation(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      const newEducation = await strapi.entityService.create(
        "api::applicant-education.applicant-education",
        {
          data: {
            ...requestData,
            applicant_id: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      ctx.body = { data: newEducation };
    } catch (error) {
      console.error("❌ Error creating education:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Delete work experience for authenticated user
  async deleteMyWorkExperience(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const { documentId } = ctx.params;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const experiences = await strapi.entityService.findMany(
        "api::applicant-work-experience.applicant-work-experience",
        {
          filters: {
            documentId: documentId,
            applicant_id: { documentId: user.applicant_id.documentId },
          },
        }
      );

      if (!experiences || experiences.length === 0) {
        return ctx.notFound("Work experience not found or unauthorized");
      }

      await strapi.entityService.delete(
        "api::applicant-work-experience.applicant-work-experience",
        experiences[0].id
      );

      ctx.status = 204;
    } catch (error) {
      console.error("❌ Error deleting work experience:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create work experience for authenticated user
  async createMyWorkExperience(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      const newExperience = await strapi.entityService.create(
        "api::applicant-work-experience.applicant-work-experience",
        {
          data: {
            ...requestData,
            applicant_id: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      ctx.body = { data: newExperience };
    } catch (error) {
      console.error("❌ Error creating work experience:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Delete training for authenticated user
  async deleteMyTraining(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const { documentId } = ctx.params;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const trainings = await strapi.entityService.findMany(
        "api::applicant-training.applicant-training",
        {
          filters: {
            documentId: documentId,
            applicant_id: { documentId: user.applicant_id.documentId },
          },
        }
      );

      if (!trainings || trainings.length === 0) {
        return ctx.notFound("Training not found or unauthorized");
      }

      await strapi.entityService.delete(
        "api::applicant-training.applicant-training",
        trainings[0].id
      );

      ctx.status = 204;
    } catch (error) {
      console.error("❌ Error deleting training:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create training for authenticated user
  async createMyTraining(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      const newTraining = await strapi.entityService.create(
        "api::applicant-training.applicant-training",
        {
          data: {
            ...requestData,
            applicant_id: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      ctx.body = { data: newTraining };
    } catch (error) {
      console.error("❌ Error creating training:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Delete award for authenticated user
  async deleteMyAward(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const { documentId } = ctx.params;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const awards = await strapi.entityService.findMany(
        "api::applicant-award.applicant-award",
        {
          filters: {
            documentId: documentId,
            applicant: { documentId: user.applicant_id.documentId },
          },
        }
      );

      if (!awards || awards.length === 0) {
        return ctx.notFound("Award not found or unauthorized");
      }

      await strapi.entityService.delete(
        "api::applicant-award.applicant-award",
        awards[0].id
      );

      ctx.status = 204;
    } catch (error) {
      console.error("❌ Error deleting award:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create award for authenticated user
  async createMyAward(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      const newAward = await strapi.entityService.create(
        "api::applicant-award.applicant-award",
        {
          data: {
            ...requestData,
            applicant: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      ctx.body = { data: newAward };
    } catch (error) {
      console.error("❌ Error creating award:", error);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Verify MQR for authenticated user
  async verifyMyMQR(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const { job_posting_document_id } = ctx.request.body;

      if (!job_posting_document_id) {
        return ctx.badRequest("Missing job_posting_document_id");
      }

      // Temporarily modify the request body to include the authenticated user's applicant
      const originalBody = ctx.request.body;
      ctx.request.body = {
        applicant_document_id: user.applicant_id.documentId,
        job_posting_document_id,
      };

      // Call the existing verifyMQR method
      const result = await this.verifyMQR(ctx);

      // Restore original body
      ctx.request.body = originalBody;

      return result;
    } catch (error) {
      console.error("❌ Error verifying MQR:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Apply to job (verify MQR + update job posting + create application)
  async applyToJob(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const { job_posting_document_id } = ctx.request.body;

      if (!job_posting_document_id) {
        return ctx.badRequest("Missing job_posting_document_id");
      }

      // Find the job posting
      const jobPostings = await strapi.entityService.findMany(
        "api::jobposting.jobposting",
        {
          filters: { documentId: job_posting_document_id },
        }
      );

      if (!jobPostings || jobPostings.length === 0) {
        return ctx.notFound("Job posting not found");
      }

      const jobPosting = jobPostings[0];

      // Update job posting to add applicant
      await strapi.entityService.update(
        "api::jobposting.jobposting",
        jobPosting.id,
        {
          data: {
            applicants: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
          },
        }
      );

      ctx.body = { success: true };
    } catch (error) {
      console.error("❌ Error applying to job:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Create job application for authenticated user
  async createMyApplication(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.badRequest("Applicant not found");
      }

      const requestData = ctx.request.body.data || ctx.request.body;

      // Create the application
      const newApplication = await strapi.entityService.create(
        "api::application.application",
        {
          data: {
            application_status: requestData.application_status || "Applied",
            applicant: {
              connect: [{ documentId: user.applicant_id.documentId }],
            },
            job: requestData.job,
          },
          populate: "*",
        }
      );

      ctx.body = { data: newApplication };
    } catch (error) {
      console.error("❌ Error creating application:", error);
      console.error("❌ Error message:", error.message);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 🔐 Get authenticated user's eligibilities
  async getMyEligibilities(ctx) {
    try {
      const userId = await verifyJWT(ctx);
      if (!userId) return;

      const user = await strapi.entityService.findOne(
        "plugin::users-permissions.user",
        userId,
        { populate: { applicant_id: true } }
      );

      if (!user?.applicant_id?.documentId) {
        return ctx.send({ data: { applicant_eligibilities: [] } });
      }

      // Find applicant by documentId
      const applicants = await strapi.entityService.findMany(
        "api::applicant.applicant",
        {
          filters: { documentId: user.applicant_id.documentId },
          populate: ["applicant_eligibilities"],
        }
      );

      if (!applicants || applicants.length === 0) {
        return ctx.send({ data: { applicant_eligibilities: [] } });
      }

      const applicant = applicants[0];

      // Now populate the nested data for eligibilities if they exist
      if (
        applicant.applicant_eligibilities &&
        applicant.applicant_eligibilities.length > 0
      ) {
        const eligibilityIds = applicant.applicant_eligibilities.map(
          (e) => e.id
        );

        const detailedEligibilities = await strapi.entityService.findMany(
          "api::applicant-eligibility.applicant-eligibility",
          {
            filters: { id: { $in: eligibilityIds } },
            populate: {
              specific_eligibilities: {
                populate: "*", // Populate all fields in specific_eligibilities
              },
            },
          }
        );

        applicant.applicant_eligibilities = detailedEligibilities;
      }

      ctx.body = { data: applicant };
    } catch (error) {
      console.error("❌ Error fetching eligibilities:", error);
      console.error("❌ Error message:", error.message);
      console.error("❌ Stack trace:", error.stack);
      ctx.internalServerError("Something went wrong");
    }
  },

  // 📤 Custom Upload Endpoint with JWT Authentication
  async customUpload(ctx) {
    try {
      // Verify JWT
      const userId = await verifyJWT(ctx);
      if (!userId) {
        return; // verifyJWT already sent 401
      }

      // Check if files were uploaded
      if (!ctx.request.files || !ctx.request.files.files) {
        return ctx.badRequest("No files uploaded");
      }

      // Use Strapi's upload service to handle the file
      const uploadService = strapi.plugin("upload").service("upload");
      const files = ctx.request.files.files;

      // Ensure files is an array
      const fileArray = Array.isArray(files) ? files : [files];

      // Upload files
      const uploadedFiles = await uploadService.upload({
        data: {},
        files: fileArray,
      });

      return ctx.send(uploadedFiles);
    } catch (error) {
      console.error("Upload error:", error);
      return ctx.internalServerError("File upload failed");
    }
  },
};

// Helper function to verify JWT
async function verifyJWT(ctx) {
  let token = ctx.cookies.get("jwt");

  if (!token) {
    const authHeader = ctx.request.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    ctx.unauthorized("No authentication token provided");
    return null;
  }

  try {
    const decoded = await strapi
      .service("plugin::users-permissions.jwt")
      .verify(token);
    if (!decoded.id) {
      ctx.unauthorized("Invalid token payload");
      return null;
    }
    return decoded.id;
  } catch (err) {
    console.error("JWT verification failed:", err);
    ctx.unauthorized("Invalid or expired token");
    return null;
  }
}
