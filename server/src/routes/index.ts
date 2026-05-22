import { Router } from 'express';
import healthRoute from './health.route';
import systemRoute from './system.route';
import authRoute from './auth.route';
import userRoute from './user.route';
import jobRoute from './job.route';
import applicationRoute from './application.route';
import recruiterRoute from './recruiter.route';
import notificationRoute from './notification.route';
import studentRoute from './student.route';
import enterpriseRoute from './enterprise.route';

const router = Router();

router.use('/api', healthRoute);
router.use('/api/system', systemRoute);
router.use('/api/auth', authRoute);
router.use('/api/users', userRoute);
router.use('/api/jobs', jobRoute);
router.use('/api/applications', applicationRoute);
router.use('/api/recruiter', recruiterRoute);
router.use('/api/notifications', notificationRoute);
router.use('/api/student', studentRoute);
router.use('/api/enterprise', enterpriseRoute);

export default router;
