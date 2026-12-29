import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import type { NextFunction, Request, Response } from 'express';
import { AppModule } from './app.module';
import { clientIp } from './common/client-ip';
import { getCorsOrigins } from './config/cors';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1']);

function isLocalRequest(req: Request): boolean {
  const host = (req.hostname ?? '').toLowerCase();
  return LOCAL_HOSTNAMES.has(host);
}

async function bootstrap() {
  // rawBody: needed for Resend (svix) webhook signature verification.
  const app = await NestFactory.create(AppModule, { rawBody: true });

  app.setGlobalPrefix('api');
  const corsOrigins = getCorsOrigins(process.env.API_CORS_ORIGINS);
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
  });
  app.use(cookieParser());
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, transform: true }),
  );

  // CSRF defense-in-depth: cookie-auth mutations must come from an allowed
  // Origin. Non-browser clients (no Origin header) are unaffected; the
  // session cookie is SameSite=Lax regardless.
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.headers.origin;
    if (origin && !corsOrigins.includes(origin)) {
      res.status(403).json({ statusCode: 403, message: 'Forbidden origin' });
      return;
    }
    next();
  });

  // Access log with the real client IP (CF-Connecting-IP via tunnel).
  // Health checks and socket.io polling are excluded to keep logs readable.
  const httpLogger = new Logger('HTTP');
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path === '/api/health' || req.path.startsWith('/socket.io')) {
      return next();
    }
    const start = Date.now();
    res.on('finish', () => {
      httpLogger.log(
        `${clientIp(req)} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`,
      );
    });
    next();
  });

  // Swagger UI + OpenAPI JSON are served ONLY to localhost requests.
  // On the public tunnel hostname (somali.softlinksolution.org) and any
  // non-local Host they return 404. Set SWAGGER_ENABLED=false to disable
  // entirely (e.g. production).
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (req.path.startsWith('/api/docs')) {
      if (!isLocalRequest(req)) {
        res.status(404).end();
        return;
      }
    }
    next();
  });

  if (process.env.SWAGGER_ENABLED !== 'false') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Somali Trade House API')
      .setDescription('Course marketplace and LMS API')
      .setVersion('0.0.1')
      .build();
    SwaggerModule.setup(
      'api/docs',
      app,
      SwaggerModule.createDocument(app, swaggerConfig),
    );
  }

  const port = Number(process.env.API_PORT ?? 3001);
  const host = process.env.API_HOST ?? '127.0.0.1';
  await app.listen(port, host);
  // eslint-disable-next-line no-console
  console.log(
    `API listening on http://${host}:${port} (docs: /api/docs, localhost only)`,
  );
}

void bootstrap();
