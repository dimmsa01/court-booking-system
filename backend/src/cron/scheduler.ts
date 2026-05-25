import cron from 'node-cron';
import {
  sendConfirmationReminders,
  releaseUnconfirmedBookings,
} from '../services/notificationService';

export function setupCronJobs(): void {
  // Every evening at 20:00 — send confirmation reminders for next day
  cron.schedule('0 20 * * *', async () => {
    console.log('[Cron] Running confirmation reminders job...');
    try {
      const count = await sendConfirmationReminders();
      console.log(`[Cron] Confirmation reminders sent: ${count}`);
    } catch (error) {
      console.error('[Cron] Error sending confirmation reminders:', error);
    }
  });

  // Every morning at 9:00 — release unconfirmed bookings and notify interested players
  cron.schedule('0 9 * * *', async () => {
    console.log('[Cron] Running release unconfirmed bookings job...');
    try {
      const count = await releaseUnconfirmedBookings();
      console.log(`[Cron] Unconfirmed bookings released: ${count}`);
    } catch (error) {
      console.error('[Cron] Error releasing unconfirmed bookings:', error);
    }
  });

  console.log('[Cron] Scheduled jobs initialized');
}
