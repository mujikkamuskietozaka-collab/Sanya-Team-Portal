
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import cors from 'cors';
import { Resend } from 'resend';
import dotenv from 'dotenv';
import * as admin from 'firebase-admin';
import fs from 'fs';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  let db: admin.firestore.Firestore;
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) {
      throw new Error('firebase-applet-config.json not found');
    }
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf-8'));

    // Initialize Firebase Admin
    if (!admin.apps.length) {
      admin.initializeApp({
        projectId: firebaseConfig.projectId,
      });
    }
    db = admin.firestore();
  } catch (err) {
    console.error('Firebase Admin initialization failed:', err);
    // Continue starting the server anyway, but API routes using DB will fail
  }

  const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

  app.use(cors());
  app.use(express.json());

  // API Route for notifications
  app.post('/api/notify', async (req, res) => {
    const { id, firstName, lastName, email, skills, reason } = req.body;

    if (!resend) {
      console.warn('RESEND_API_KEY is not set. Email not sent.');
      return res.status(200).json({ success: true, message: 'Notification skipped (no API key)' });
    }

    const host = req.get('host');
    const protocol = req.protocol;
    const approveUrl = `${protocol}://${host}/api/approve/${id}`;

    try {
      const { data, error } = await resend.emails.send({
        from: 'Sanya Team <notifications@resend.dev>',
        to: ['jabbar.melikov@gmail.com'],
        subject: `Новая заявка: ${firstName} ${lastName}`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
            <h1 style="color: #0ea5e9;">Новая заявка в Sanya Team</h1>
            <p><strong>Имя:</strong> ${firstName} ${lastName}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Навыки:</strong> ${skills}</p>
            <p><strong>Почему хочет в команду:</strong></p>
            <p style="background: #f8fafc; padding: 15px; border-radius: 8px;">${reason}</p>
            
            <div style="margin-top: 30px; text-align: center;">
              <a href="${approveUrl}" style="background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Принять в команду
              </a>
            </div>
            
            <hr style="margin-top: 30px; border: 0; border-top: 1px solid #eee;" />
            <p style="font-size: 12px; color: #64748b;">Это автоматическое уведомление от вашего портала.</p>
          </div>
        `,
      });

      if (error) {
        console.error('Resend error:', error);
        return res.status(500).json({ error: error.message });
      }

      res.status(200).json({ success: true, data });
    } catch (err) {
      console.error('Email error:', err);
      res.status(500).json({ error: 'Failed to send email' });
    }
  });

  // API Route for approval (HTML version for email links)
  app.get('/api/approve/:id', async (req, res) => {
    const { id } = req.params;

    try {
      if (!db) throw new Error('Database not initialized');
      const result = await approveApplication(id);
      
      if (result.error) {
        return res.status(result.status || 500).send(result.error);
      }

      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <title>Заявка одобрена</title>
          <style>
            body { font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh; margin: 0; background: #020617; color: white; text-align: center; }
            .card { background: #0f172a; padding: 40px; border-radius: 24px; border: 1px solid #1e293b; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5); }
            h1 { color: #10b981; margin-bottom: 10px; }
            p { color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>Успешно!</h1>
            <p>Заявка была одобрена.</p>
            <p>Сообщение с приглашением в Discord отправлено на почту кандидата.</p>
          </div>
        </body>
        </html>
      `);
    } catch (err) {
      console.error('Approve error:', err);
      res.status(500).send('Ошибка при обработке одобрения: ' + (err as Error).message);
    }
  });

  // Internal API for dashboard updates
  app.post('/api/applications/:id/status', async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!db) return res.status(500).json({ error: 'Database not initialized' });

    if (status !== 'approved') {
      try {
        await db.collection('applications').doc(id).update({ status });
        return res.json({ success: true });
      } catch (err) {
        return res.status(500).json({ error: (err as Error).message });
      }
    }

    try {
      const result = await approveApplication(id);
      if (result.error) {
        return res.status(result.status || 500).json({ error: result.error });
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  async function approveApplication(id: string) {
    if (!db) return { error: 'Database not initialized', status: 500 };
    const appRef = db.collection('applications').doc(id);
    const appDoc = await appRef.get();

    if (!appDoc.exists) {
      return { error: 'Заявка не найдена', status: 404 };
    }

    const appData = appDoc.data();
    if (appData?.status === 'approved') {
      return { success: true }; 
    }

    // Update status
    await appRef.update({ status: 'approved' });

    // Send confirmation email to applicant
    if (resend && appData?.email) {
      await resend.emails.send({
        from: 'Sanya Team <notifications@resend.dev>',
        to: [appData.email],
        subject: 'Ваша заявка в Sanya Team одобрена!',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h1 style="color: #0ea5e9;">Поздравляем, ${appData.firstName}!</h1>
            <p>Твоя заявка в <strong>Sanya Team</strong> была рассмотрена и одобрена.</p>
            <p>Мы рады видеть тебя в нашей команде!</p>
            
            <div style="margin: 30px 0; background: #f0f9ff; border: 1px solid #bae6fd; padding: 20px; border-radius: 12px; text-align: center;">
              <p style="margin-bottom: 20px; font-weight: bold;">Переходи в наш Discord для дальнейших инструкций:</p>
              <a href="https://discord.gg/sBEjcUvQra" style="background: #5865F2; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                Войти в Discord
              </a>
            </div>
            
            <p>До встречи!</p>
            <p><em>Команда Sanya Team</em></p>
          </div>
        `,
      });
    }
    return { success: true };
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer();
