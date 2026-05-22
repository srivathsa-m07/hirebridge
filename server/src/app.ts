import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import routes from './routes';
import { errorHandler } from './middleware/error.middleware';
import { requestContext } from './middleware/requestContext.middleware';
import { requestLogger } from './middleware/requestLogger.middleware';
import { sanitizeBody } from './middleware/sanitize.middleware';
import { getApiRateLimiter } from './middleware/rateLimit.middleware';
import { sendError } from './utils/response';
import { logger } from './utils/logger';
import { getConfig } from './config/env';

export function createApp(): Application {
  const app: Application = express();
  const cfg = getConfig();

  if (cfg.trustProxy) {
    app.set('trust proxy', 1);
  }

  app.use(requestContext);
  app.use(helmet({ contentSecurityPolicy: cfg.isProduction }));
  app.use(compression());
  app.use(
    cors({
      origin: cfg.corsOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    })
  );

  app.use('/api', getApiRateLimiter());

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ limit: '2mb', extended: true }));
  app.use(sanitizeBody);
  app.use(requestLogger);

  app.use('/', routes);

  app.use((req, res) => {
    logger.warn('route_not_found', { requestId: req.requestId, path: req.path, method: req.method });
    sendError(res, 'Route not found', 404);
  });

  app.use(errorHandler);

  return app;
}

export default createApp;
