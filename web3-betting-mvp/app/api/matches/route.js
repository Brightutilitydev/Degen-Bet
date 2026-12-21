import { NextResponse } from 'next/server';

const ODDS_API_URL = 'https://api.the-odds-api.com/v4/sports/soccer_epl/odds/';

export async function GET() {
  const apiKey = process.env.SPORTS_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Sports API key is not configured.' },
      { status: 500 }
    );
  }

  const url = new URL(ODDS_API_URL);
  url.searchParams.set('apiKey', apiKey);
  url.searchParams.set('regions', 'uk');
  url.searchParams.set('markets', 'h2h');

  try {
    const response = await fetch(url, { next: { revalidate: 60 } });

    if (response.status === 429) {
      return NextResponse.json(
        { error: 'Sports data rate limit exceeded. Please try again later.' },
        { status: 429 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        { error: 'Unable to fetch sports data.' },
        { status: response.status }
      );
    }

    const matches = await response.json();
    const formattedMatches = matches.map((match) => {
      const outcomes = match.bookmakers?.[0]?.markets?.find(
        (market) => market.key === 'h2h'
      )?.outcomes ?? [];
      const getPrice = (name) => outcomes.find((outcome) => outcome.name === name)?.price ?? null;

      return {
        id: match.id,
        home_team: match.home_team,
        away_team: match.away_team,
        commence_time: match.commence_time,
        odds: {
          home: getPrice(match.home_team),
          draw: getPrice('Draw'),
          away: getPrice(match.away_team),
        },
      };
    });

    return NextResponse.json(formattedMatches);
  } catch {
    return NextResponse.json(
      { error: 'Unable to connect to the sports data provider.' },
      { status: 502 }
    );
  }
}
