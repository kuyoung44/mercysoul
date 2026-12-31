import express from 'express';
import { integrationRegistryStatus } from './registry.js';

const router = express.Router();

router.get('/', (_req, res) => {
  res.status(200).json(integrationRegistryStatus());
});

export default router;
