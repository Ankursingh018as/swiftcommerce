#!/usr/bin/env node

import 'dotenv/config';
import http from 'http';

import app from '../app.js';
import { connectDatabase } from '../db.js';
import logger from '../middleware/logger.js';

const port = normalizePort(process.env.PORT || 5000);
app.set('port', port);

const server = http.createServer(app);

startServer();

server.on('error', onError);
server.on('listening', onListening);

async function startServer() {
  try {
    await connectDatabase();
    server.listen(port, () => {
      logger.info(`\nServer running on http://localhost:${port}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}\n`);
      if (process.env.USING_IN_MEMORY_MONGO === 'true') {
        logger.info('Embedded MongoDB is active for local development');
        logger.info('Demo admin: admin@swiftcart.local / Admin12345');
      }
    });
  } catch (error) {
    logger.error(`Database bootstrap failed: ${error.message}`);
    process.exit(1);
  }
}

function normalizePort(val) {
  const parsedPort = parseInt(val, 10);
  return Number.isNaN(parsedPort) || parsedPort < 0 ? '5000' : parsedPort;
}

function onError(error) {
  if (error.syscall !== 'listen') {
    throw error;
  }

  const bind = typeof port === 'string' ? `Pipe ${port}` : `Port ${port}`;

  switch (error.code) {
    case 'EACCES':
      logger.error(`${bind} requires elevated privileges`);
      process.exit(1);
      break;
    case 'EADDRINUSE':
      logger.error(`${bind} is already in use`);
      process.exit(1);
      break;
    default:
      throw error;
  }
}

function onListening() {
  const addr = server.address();
  const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${addr.port}`;
  logger.info(`Listening on ${bind}`);
}
