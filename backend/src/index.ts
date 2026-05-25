import express from 'express';
import cors from 'cors';
import { config } from './config';
import { setupCronJobs } from './cron/scheduler';

import authRoutes from './routes/auth';
import facilityRoutes from './routes/facilities';
import courtRoutes from './routes/courts';
import slotRoutes from './routes/slots';
import bookingRoutes from './routes/bookings';
import playerRoutes from './routes/players';
import notificationRoutes from './routes/notifications';
import sparringRoutes from './routes/sparring';
import ratingRoutes from './routes/ratings';
import chatRoutes from './routes/chats';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/facilities', facilityRoutes);
app.use('/api/courts', courtRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/sparring', sparringRoutes);
app.use('/api/ratings', ratingRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok', timestamp: new Date().toISOString() } });
});

// Setup cron jobs
setupCronJobs();

// Start server
app.listen(config.port, () => {
  console.log(`Server running on http://localhost:${config.port}`);
});

export default app;
