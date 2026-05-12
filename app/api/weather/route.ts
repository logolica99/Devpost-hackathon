import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const city = req.nextUrl.searchParams.get('city');
  if (!city) return NextResponse.json({ error: 'city required' }, { status: 400 });

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${process.env.OPENWEATHER_API_KEY}&units=imperial`,
      { next: { revalidate: 600 } } // cache 10 min
    );
    if (!res.ok) throw new Error(`OpenWeather ${res.status}`);
    const data = await res.json();
    return NextResponse.json({
      temp: Math.round(data.main.temp),
      feels: Math.round(data.main.feels_like),
      description: data.weather?.[0]?.description ?? '',
      humidity: data.main.humidity,
      city: data.name,
    });
  } catch {
    return NextResponse.json({ temp: 72, feels: 70, description: 'pleasant', humidity: 50, city, degraded: true });
  }
}
