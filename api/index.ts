import type { IncomingMessage, ServerResponse } from 'http';
import app from '../server';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  const rawUrl = req.url || '/api';

  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    const vercelPath = parsed.searchParams.get('__vercel_path');

    if (vercelPath !== null) {
      parsed.searchParams.delete('__vercel_path');
      const normalizedSubpath = vercelPath.replace(/^\/+/, '');
      const remainingQuery = parsed.searchParams.toString();
      req.url = `/api/${normalizedSubpath}${remainingQuery ? `?${remainingQuery}` : ''}`;
    } else if (parsed.pathname === '/api/index') {
      const remainingQuery = parsed.searchParams.toString();
      req.url = `/api${remainingQuery ? `?${remainingQuery}` : ''}`;
    } else if (!parsed.pathname.startsWith('/api')) {
      const normalizedPath = parsed.pathname.startsWith('/') ? parsed.pathname : `/${parsed.pathname}`;
      req.url = `/api${normalizedPath}${parsed.search}`;
    }
  } catch {
    if (req.url && !req.url.startsWith('/api')) {
      req.url = `/api${req.url.startsWith('/') ? req.url : `/${req.url}`}`;
    }
  }

  return app(req as any, res as any);
}
