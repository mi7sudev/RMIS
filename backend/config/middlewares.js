module.exports = [
  "strapi::errors",
  "strapi::security",
  "strapi::security",
  {
    name: "strapi::cors",
    config: {
      origin: [
        "http://localhost:1338",
        "http://10.10.120.15:1404",
        "http://localhost:1404",
        "http://localhost:8080",
        "http://localhost:9000",
        "http://localhost:3000",
        "http://10.10.120.231:3000",
        "http://localhost:1338",
        "https://recruitment.bakalmirdc.site",
      ], // Replace with your app domains
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"], // Allowed HTTP methods
      headers: ["Content-Type", "Authorization"], // Allowed headers
      credentials: true, // Allow sending cookies
    },
  },
  "strapi::poweredBy",
  "strapi::logger",
  "strapi::query",
  {
    name: "strapi::body",
    config: {
      formLimit: "256mb",
      jsonLimit: "256mb",
      textLimit: "256mb",
      formidable: {
        maxFileSize: 10 * 1024 * 1024, // 10MB
      },
    },
  },
  {
    name: "strapi::session",
    config: {
      maxAge: 86400000, // 24 hours in milliseconds
      httpOnly: true,
      secure: false, // Changed to false for localhost development
      sameSite: "Lax", // Changed from 'strict' to 'Lax' for localhost
      // You may need to investigate further configuration options.
    },
  },
  {
    resolve: "./src/middlewares/position.js",
    config: {},
  },
  "strapi::favicon",
  "strapi::public",
];
