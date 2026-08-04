# RMIS Frontend

Recruitment Management Information System (RMIS) - Frontend Application built with Quasar Framework and Vue 3.

---

## 🛠️ Local Development Setup

Follow these steps to run the application locally on your machine.

### 1. Prerequisites
Ensure you have the following installed:
- **Node.js**: Version 18, 20, 22, or 24 is recommended.
- **npm**: Comes bundled with Node.js.

### 2. Environment Variables Configuration
The application requires a `.env` file in the root directory. If it doesn't exist, create a file named `.env` and configure the following variables:

```env
STRAPI_API_KEY=your_strapi_api_key_here
STRAPI_SECRET_KEY=your_strapi_secret_key_here
```

### 3. Install Dependencies
Install all package dependencies using npm:

```bash
npm install
```

### 4. Run the Development Server
Start the local development server with hot-code reloading:

```bash
npm run dev
```

Once the server starts successfully, the terminal will display the local URL. Open your browser and navigate to:
👉 **[http://localhost:9000/](http://localhost:9000/)**

---

## ⚙️ Additional Commands

### Format Files
Automatically format source files using Prettier:
```bash
npm run format
```

### Lint Files
Perform linting to find code style and quality issues:
```bash
npm run lint
```

### Build for Production
Compile and optimize the application for production deployment:
```bash
npm run build
```
This generates the production-ready assets in the `dist/` directory.

---

## 📖 Configuration Details
For custom build configs, router modes, or plugin registration, check [quasar.config.js](quasar.config.js) or refer to the official [Quasar CLI Configuration Guide](https://v2.quasar.dev/quasar-cli-vite/quasar-config-js).
