# Use an official Node.js runtime as a parent image
FROM node:18-alpine


# Set the working directory in the container
WORKDIR /app


# Copy package.json and package-lock.json
COPY package*.json ./


# Install dependencies
RUN npm install


# Copy the rest of the application's source code
COPY . .


# Expose the port your Feathers.js app runs on (adjust if needed)
EXPOSE 1338


# Start the Feathers.js app
CMD ["npm", "run", "develop"]


