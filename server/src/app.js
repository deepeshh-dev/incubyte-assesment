import express from 'express';

/**
 * Application factory — routes and middleware wired in later commits.
 * @returns {import('express').Express}
 */
export function createApp() {
  const app = express();
  app.use(express.json());
  return app;
}
