import { Router } from 'express';
import { insightsController } from '../controllers/insightsController.js';

const router = Router();

router.get('/countries', insightsController.countryMetrics);
router.get('/countries/:country/job-titles', insightsController.jobTitleAverages);
router.get('/countries/:country/histogram', insightsController.salaryHistogram);

export default router;
