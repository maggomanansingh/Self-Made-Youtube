import swaggerJsdoc from "swagger-jsdoc";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Self-Youtube API",
      version: "1.0.0",
      description:
        "REST API for self-youtube with user authentication, video, likes, playlist, comments and tweets.",
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT}`,
        description: "Local development server",
      },
    ],
    
  },

  apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
