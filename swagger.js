import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Vingo Backend API',
      version: '1.0.0',
      description: 'Authentication and user management API'
    },
    servers: [
      { url: 'http://localhost:8000' } // your backend URL
    ]
  },
  apis: ['./routes/*.js'] // path to your route files with swagger comments
};

const specs = swaggerJsDoc(options);

export const swaggerDocs = (app) => {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
};
