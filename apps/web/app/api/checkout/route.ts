import { NextResponse } from 'next/server';

const DODO_API_URL = 'https://live.dodopayments.com/checkouts';
const DODO_API_KEY = process.env.DODO_PAYMENTS_API_KEY || '';

const DODO_PRODUCTS: Record<string, string> = {
  Starter: 'pdt_0NrDQg6KvGSVuaZBRcRog',
  Growth: 'pdt_0NrDQm1j9QWJOVAStG76Q',
  Enterprise: 'pdt_0NrDQm4y7UJ6a18mhE4k0',
};

// Rate limiter: Max 8 checkout session creations per minute per IP
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  if (entry.count >= 8) {
    return true;
  }
  entry.count++;
  return false;
}

export async function POST(req: Request) {
  try {
    const clientIp = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    if (checkRateLimit(clientIp)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a moment before trying again.' }, { status: 429 });
    }

    const body = await req.json();
    const { plan = 'Growth', name, email, podcast_name } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
    }

    // Record trial lead to internal Go backend DB
    const internalApi = process.env.API_INTERNAL_URL || 'http://localhost:8080';
    let leadRecorded = false;
    try {
      const leadRes = await fetch(`${internalApi}/api/public/trial-leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name || '',
          email,
          podcast_name: podcast_name || '',
          plan,
          subdomain: body.subdomain || '',
        }),
        signal: AbortSignal.timeout(4000),
      });
      leadRecorded = leadRes.ok;
    } catch (err) {
      console.warn('Could not record trial lead to internal API:', err);
    }

    if (!DODO_API_KEY) {
      if (leadRecorded) {
        return NextResponse.json({ success: true, mode: 'trial_lead', checkout_url: null });
      }
      return NextResponse.json({ error: 'Payment provider is not configured.' }, { status: 503 });
    }

    const productId = DODO_PRODUCTS[plan] || DODO_PRODUCTS.Growth;

    const payload = {
      product_cart: [
        {
          product_id: productId,
          quantity: 1,
        },
      ],
      customer: {
        name: name ? String(name).trim() : 'Podcaster',
        email: String(email).trim().toLowerCase(),
      },
      metadata: {
        plan: String(plan),
        podcast_name: podcast_name ? String(podcast_name).trim() : '',
        utm_source: typeof body.utm_source === 'string' ? body.utm_source.slice(0, 80) : '',
        utm_medium: typeof body.utm_medium === 'string' ? body.utm_medium.slice(0, 80) : '',
        utm_campaign: typeof body.utm_campaign === 'string' ? body.utm_campaign.slice(0, 80) : '',
        source_page: typeof body.source_page === 'string' ? body.source_page.slice(0, 120) : '',
      },
      return_url: 'https://podcastdistribution.net/checkout/success',
    };

    const res = await fetch(DODO_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DODO_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Dodo Payments API error:', res.status, errorText);
      if (leadRecorded && (errorText.includes('MERCHANT_NOT_LIVE') || res.status === 403 || res.status >= 500)) {
        return NextResponse.json({
          success: true,
          mode: 'trial_lead',
          checkout_url: null,
        });
      }
      return NextResponse.json(
        { error: 'Failed to create checkout session with payment provider', details: errorText },
        { status: res.status }
      );
    }

    const data = await res.json();
    return NextResponse.json({
      success: true,
      checkout_url: data.checkout_url,
      session_id: data.session_id,
    });
  } catch (err: any) {
    console.error('Checkout error:', err);
    return NextResponse.json(
      { error: 'Internal checkout error', message: err?.message || 'Unknown error' },
      { status: 500 }
    );
  }
}

