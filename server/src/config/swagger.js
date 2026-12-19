import swaggerJsdoc from "swagger-jsdoc";

const options = {
    definition: {
        openapi: "3.0.0",

        info: {
            title: "Self-Youtube API",
            version: "1.0.0",
            description:
                "REST API for self-youtube with user authentication, video, likes, playlist, comments and tweets."
        },

        servers: [
            {
                url: `http://localhost:${process.env.PORT || 8000}`,
                description: "Local development server"
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            }
        }
    },

    apis: ["./src/routes/*.js"]
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
