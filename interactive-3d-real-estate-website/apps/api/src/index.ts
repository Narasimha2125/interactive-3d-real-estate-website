 import { Elysia, t } from 'elysia';
import { cors } from '@elysiajs/cors';
import nodemailer from 'nodemailer';

const port = Number(Bun.env.PORT || 4000);
const allowedOrigins = (Bun.env.FRONTEND_ORIGIN || 'http://localhost:3000')
  .split(',')
  .map((entry) => entry.trim())
  .filter((entry) => entry.length > 0 && entry !== '*');
const trustProxy = Bun.env.TRUST_PROXY === 'true';
const required = ['SMTP_HOST','SMTP_USER','SMTP_PASS','MAIL_FROM','MAIL_TO'];
const configured = required.every(k => Boolean(Bun.env[k]));
const transporter = configured ? nodemailer.createTransport({
  host: Bun.env.SMTP_HOST, port: Number(Bun.env.SMTP_PORT || 465),
  secure: (Bun.env.SMTP_SECURE || 'true') === 'true',
  auth: { user: Bun.env.SMTP_USER, pass: Bun.env.SMTP_PASS }
}) : null;

const RATE_WINDOW_MS = 15 * 60_000;
const RATE_MAX_HITS = 5;
const MAX_RATE_ENTRIES = 10_000;
const hits = new Map<string, { count:number; reset:number }>();

function rateLimit(ip:string) {
  const now = Date.now();
  for (const [key, entry] of hits) {
    if (entry.reset < now) hits.delete(key);
  }
  const current = hits.get(ip);
  if (!current) {
    if (hits.size >= MAX_RATE_ENTRIES) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey !== undefined) hits.delete(oldestKey);
    }
    hits.set(ip, { count: 1, reset: now + RATE_WINDOW_MS });
    return true;
  }
  if (current.count >= RATE_MAX_HITS) return false;
  current.count++;
  return true;
}

function getClientIp(request: Request, socketIp?: string) {
  if (trustProxy) {
    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (forwarded) return forwarded;
    const realIp = request.headers.get('x-real-ip')?.trim();
    if (realIp) return realIp;
  }
  return socketIp || 'local';
}

const safe = (s:string) => s.replace(/[\r\n]+/g, ' ').replace(/[\u0000-\u001F\u007F<>]/g, '').trim();

const app = new Elysia()
  .use(cors({ origin: allowedOrigins, methods:['GET','POST'], allowedHeaders:['Content-Type'] }))
  .onError(({ code, error, set }) => {
    if (code === 'PARSE') {
      set.status = 400;
      return { message: 'Invalid JSON request body.' };
    }
    if (code === 'VALIDATION') {
      set.status = 400;
      let fields: Array<{ field: string; message: string }> = [];
      if ('message' in error && typeof error.message === 'string') {
        try {
          const parsed = JSON.parse(error.message);
          if (Array.isArray(parsed?.errors)) {
            fields = parsed.errors.map((e: { path?: string; summary?: string; message?: string }) => ({
              field: (e.path || '').replace(/^\//, '') || 'body',
              message: e.summary || e.message || 'Invalid value'
            }));
          }
        } catch {
          // Fallback to generic message if error.message is not JSON
        }
      }
      return {
        message: fields[0]?.message || 'Please check your form details and try again.',
        ...(fields.length > 0 ? { fields } : {})
      };
    }
  })
  .get('/health', async () => {
    let smtpVerified = false;
    if (transporter) {
      try {
        await Promise.race([
          transporter.verify(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('SMTP verify timeout')), 3000))
        ]);
        smtpVerified = true;
      } catch {
        smtpVerified = false;
      }
    }
    return { ok:true, service:'aurelia-api', smtpConfigured:configured, smtpVerified };
  })
  .post('/api/viewings', async ({ body, request, set, server }) => {
    const ip = getClientIp(request, server?.requestIP(request)?.address);
    if(!rateLimit(ip)){set.status=429;return {message:'Too many requests. Please try again later.'}}
    if(!transporter){set.status=503;return {message:'Viewing requests are temporarily unavailable. Please contact the sales team.'}}
    const {name,email,phone,date,time,message,floor,tower,apartment}=body;
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || date < new Date().toISOString().slice(0, 10)) {
      set.status = 400;
      return { message: 'Please provide a valid viewing date that is not in the past.', fields: [{ field: 'date', message: 'Choose today or a future date.' }] };
    }
    const cleanName = safe(name);
    const cleanEmail = safe(email);
    const cleanTime = time ? safe(time) : 'Flexible';
    const cleanTower = tower ? safe(tower) : 'Not specified';
    const lead = [
      `Name: ${cleanName}`,`Email: ${cleanEmail}`,`Phone: ${safe(phone)}`,
      `Preferred date: ${date ? safe(date) : 'Not specified'}`,
      `Preferred time: ${cleanTime}`,
      `Tower: ${cleanTower}`,`Floor: ${floor}`,`Apartment: ${safe(apartment)}`,
      `Message: ${message ? safe(message) : '—'}`
    ].join('\n');
    try {
      await transporter.sendMail({from:Bun.env.MAIL_FROM,to:Bun.env.MAIL_TO,replyTo:cleanEmail,subject:`Aurelia viewing request — ${cleanName} (${safe(apartment)})`,text:lead});
    } catch(error) {
      console.error('Primary SMTP delivery failed:', error instanceof Error ? error.message : 'unknown error');
      set.status=502;return {message:'We could not send your request right now. Please try again shortly.'};
    }
    if(Bun.env.SEND_VISITOR_CONFIRMATION==='true') {
      try {
        await transporter.sendMail({from:Bun.env.MAIL_FROM,to:cleanEmail,subject:'We received your Aurelia viewing request',text:`Dear ${cleanName},\n\nThank you for your interest in Aurelia Residences.\n\nRequested Viewing Summary:\nResidence: ${safe(apartment)} (Tower ${cleanTower}, Level ${floor})\nPreferred Date: ${safe(date)}\nPreferred Time: ${cleanTime}\n\nOur private sales team will be in touch shortly to confirm your appointment.\n\nWarm regards,\nAurelia Residences`});
      } catch(confirmError) {
        console.error('Visitor confirmation email failed:', confirmError instanceof Error ? confirmError.message : 'unknown error');
      }
    }
    return {ok:true,message:'Request sent'};
  }, { body:t.Object({
    name:t.String({minLength:2,maxLength:100}), email:t.String({format:'email',maxLength:254}),
    phone:t.String({minLength:7,maxLength:30}), date:t.String({minLength:10,maxLength:10,pattern:'^\\d{4}-\\d{2}-\\d{2}$'}),
    time:t.Optional(t.String({maxLength:30})),
    message:t.Optional(t.String({maxLength:2000})), floor:t.Number({minimum:1,maximum:15}),
    tower:t.Optional(t.String({maxLength:10})),
    apartment:t.String({minLength:2,maxLength:30})
  })})
  .listen(port);

console.log(`Aurelia API listening on ${app.server?.hostname}:${app.server?.port}`);
