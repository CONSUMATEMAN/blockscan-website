
import { NextResponse } from "next/server";

const POOL_ADDRESS = "0xe1e6551fc5f81956645d161cCf6242Fe91CB417F";

const API_URL =
  `https://api.geckoterminal.com/api/v2/networks/bsc/pools/${POOL_ADDRESS}`;

function toNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function GET() {
  try {
    const response = await fetch(
      `${API_URL}?include=base_token,quote_token,dex`,
      {
        headers: {
          Accept: "application/json;version=20230302",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Market data is temporarily unavailable. Please try again shortly.",
        },
        { status: response.status }
      );
    }

    const result = await response.json();
    const attributes = result?.data?.attributes;

    if (!attributes) {
      return NextResponse.json(
        {
          success: false,
          message: "No market information was returned for this pool.",
        },
        { status: 404 }
      );
    }

    const buys = toNumber(attributes.h24_buy_count);
    const sells = toNumber(attributes.h24_sell_count);

    const transactions =
      toNumber(attributes.h24_tx_count) ??
      (buys !== null && sells !== null ? buys + sells : null);

    return NextResponse.json(
      {
        success: true,
        market: {
          pair: attributes.name ?? "$BLOCK / WBNB",
          price: toNumber(attributes.base_token_price_usd),
          marketCap: toNumber(attributes.market_cap_usd),
          fdv: toNumber(attributes.fdv_usd),
          volume24h: toNumber(attributes.volume_usd?.h24),
          liquidity: toNumber(attributes.reserve_in_usd),
          priceChange24h: toNumber(
            attributes.price_change_percentage?.h24
          ),
          transactions24h: transactions,
          buys24h: buys,
          sells24h: sells,
          poolAddress: POOL_ADDRESS,
          dex: "PancakeSwap V2",
          network: "BNB Smart Chain",
          source: "GeckoTerminal",
          updatedAt: new Date().toISOString(),
        },
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to connect to the market data provider.",
      },
      { status: 500 }
    );
  }
}
