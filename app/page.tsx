
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

const CONTRACT = "0x6645662F96075a6d8F237d7d92d18c9C42de90D3";
const POOL = "0xe1e6551fc5f81956645d161cCf6242Fe91CB417F";
const COMMUNITY_LINK = "https://t.me/BlockScanNews";

const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noopener noreferrer",
};

const launchButtonStyle = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "linear-gradient(135deg, #ffe878 0%, #FCD303 48%, #e6a900 100%)",
  color: "#080808",
  padding: "12px 19px",
  borderRadius: 8,
  fontWeight: 900,
  fontSize: 12,
  letterSpacing: 1,
  textDecoration: "none",
  border: "1px solid rgba(255,232,120,0.9)",
  boxShadow: "0 0 18px rgba(252,211,3,0.38)",
  whiteSpace: "nowrap" as const,
};

type MarketData = {
  pair: string;
  price: number | null;
  marketCap: number | null;
  fdv: number | null;
  volume24h: number | null;
  liquidity: number | null;
  priceChange24h: number | null;
  transactions24h: number | null;
  buys24h: number | null;
  sells24h: number | null;
  poolAddress: string;
  dex: string;
  network: string;
  source: string;
  updatedAt: string;
};

type MarketResponse = {
  success: boolean;
  market?: MarketData;
  message?: string;
};

const utilities = [
  {
    number: "01",
    name: "BLOCK TRENDING",
    category: "TOKEN DISCOVERY",
    icon: "↗",
    description:
      "Discover emerging projects, monitor token activity and explore opportunities gaining attention across the blockchain ecosystem.",
    link: "https://t.me/BlockBSCTrending",
    action: "EXPLORE TRENDING",
    status: "LIVE",
  },
  {
    number: "02",
    name: "BLOCK BUYBOT",
    category: "ON-CHAIN TRACKING",
    icon: "◈",
    description:
      "Automated buy notifications and transaction tracking designed to strengthen cryptocurrency community engagement.",
    link: "https://t.me/BlockScanBuybot",
    action: "OPEN BUYBOT",
    status: "LIVE",
  },
  {
    number: "03",
    name: "BLOCK SCANNER",
    category: "CONTRACT INTELLIGENCE",
    icon: "⌕",
    description:
      "Smart contract research, ownership analysis and security-related information designed to make blockchain research easier.",
    link: "https://bscscan.com",
    action: "EXPLORE BSC SCAN",
    status: "IN DEVELOPMENT",
  },
  {
    number: "04",
    name: "BLOCKSCAN AI",
    category: "ARTIFICIAL INTELLIGENCE",
    icon: "✧",
    description:
      "AI-powered blockchain assistance, community moderation, contract research and automated content creation.",
    link: "https://t.me/BLOCKSCAN_AI_bot",
    action: "LAUNCH AI ASSISTANT",
    status: "DEVELOPING",
  },
];

const aboutUtilities = [
  {
    number: "01",
    name: "BLOCK TRENDING",
    subtitle: "DISCOVER WHAT'S MOVING",
    description:
      "BLOCK TRENDING is designed to help cryptocurrency users discover projects gaining traction within the blockchain ecosystem.",
    details:
      "Through token activity tracking, community engagement and market visibility, emerging projects can gain exposure while traders discover new opportunities. Our first supported channel focuses on BNB Smart Chain, with room for expansion into additional blockchain networks.",
  },
  {
    number: "02",
    name: "BLOCK BUYBOT",
    subtitle: "REAL-TIME TRANSACTION INTELLIGENCE",
    description:
      "BLOCK BUYBOT brings automated blockchain transaction notifications directly into Telegram communities.",
    details:
      "The system monitors eligible on-chain buy transactions and delivers automated notifications. Its vision is to make token activity more visible, strengthen community engagement and provide project owners with a useful transaction-tracking solution.",
  },
  {
    number: "03",
    name: "BLOCK SCANNER",
    subtitle: "SMARTER CONTRACT RESEARCH",
    description:
      "BLOCK SCANNER is being developed to make smart contract research more accessible.",
    details:
      "The goal is to provide useful contract information, ownership analysis, transaction insights and security-related indicators. By simplifying complex blockchain information, users can make more informed research decisions before interacting with unfamiliar contracts.",
  },
  {
    number: "04",
    name: "BLOCKSCAN AI",
    subtitle: "ARTIFICIAL INTELLIGENCE MEETS BLOCKCHAIN",
    description:
      "BLOCKSCAN AI combines artificial intelligence with blockchain-focused assistance.",
    details:
      "Planned capabilities include smart contract scanning assistance, AI-powered Telegram moderation, automated cryptocurrency content creation, intelligent crypto assistance and tools that help project owners and communities work more efficiently.",
  },
  {
    number: "05",
    name: "BLOCK LAUNCH",
    subtitle: "CREATE. DEPLOY. GROW.",
    description:
      "BLOCK LAUNCH is the planned token launch utility within the BLOCKSCAN ecosystem.",
    details:
      "Its objective is to simplify token creation and deployment through an accessible interface. BLOCK LAUNCH will also incorporate an integrated $BLOCK reward mechanism, connecting platform activity with the wider BLOCKSCAN token ecosystem.",
  },
];

const developmentGoals = [
  "Expanding blockchain network support.",
  "Improving smart contract intelligence.",
  "Developing automated transaction tracking.",
  "Integrating artificial intelligence into crypto utilities.",
  "Building accessible token creation and deployment tools.",
  "Increasing the practical utility of the BLOCKSCAN ecosystem.",
  "Creating stronger connections between platform growth and $BLOCK.",
];

function formatUSD(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: value > 0 && value < 0.01 ? 12 : 2,
  }).format(value);
}

function formatPrice(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return `$${value.toLocaleString("en-US", {
    maximumSignificantDigits: 8,
  })}`;
}

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "Unavailable";
  }

  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 0,
  }).format(value);
}

function MarketCard({
  label,
  value,
  detail,
}: {
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(252,211,3,0.15)",
        borderRadius: 12,
        padding: "23px 21px",
        minWidth: 0,
      }}
    >
      <div
        style={{
          color: "#aaa9a3",
          fontSize: 11,
          letterSpacing: 1.5,
          fontWeight: 600,
          marginBottom: 13,
        }}
      >
        {label}
      </div>

      <div
        style={{
          color: "#f9f8f3",
          fontSize: "clamp(19px, 2.2vw, 27px)",
          fontWeight: 700,
          overflowWrap: "anywhere",
        }}
      >
        {value}
      </div>

      {detail && (
        <div
          style={{
            color: "#85847e",
            fontSize: 11,
            marginTop: 9,
            lineHeight: 1.5,
          }}
        >
          {detail}
        </div>
      )}
    </div>
  );
}

function BlockMarketTracker() {
  const [market, setMarket] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  useEffect(() => {
    let active = true;

    async function loadMarket() {
      try {
        const response = await fetch("/api/block-market", {
          cache: "no-store",
        });

        const result: MarketResponse = await response.json();

        if (!response.ok || !result.success || !result.market) {
          throw new Error(
            result.message || "Market data is temporarily unavailable."
          );
        }

        if (active) {
          setMarket(result.market);
          setError("");
          setLastUpdated(new Date().toLocaleTimeString());
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load market information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadMarket();

    const interval = window.setInterval(loadMarket, 60000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const change = market?.priceChange24h;
  const changeAvailable = change !== null && change !== undefined;
  const positive = changeAvailable && change >= 0;

  const marketCards = [
    {
      label: "MARKET CAPITALIZATION",
      value: formatUSD(market?.marketCap),
      detail: "Reported circulating market cap",
    },
    {
      label: "FULLY DILUTED VALUATION",
      value: formatUSD(market?.fdv),
      detail: "Based on fully diluted valuation",
    },
    {
      label: "24H TRADING VOLUME",
      value: formatUSD(market?.volume24h),
      detail: "Trading activity over 24 hours",
    },
    {
      label: "POOL LIQUIDITY",
      value: formatUSD(market?.liquidity),
      detail: "Reported pool reserve value",
    },
    {
      label: "24H PRICE CHANGE",
      value: changeAvailable
        ? `${positive ? "+" : ""}${change.toFixed(2)}%`
        : "Unavailable",
      detail: "GeckoTerminal reported movement",
    },
    {
      label: "TOKEN HOLDERS",
      value: "Awaiting data source",
      detail: "Holder tracking integration pending",
    },
    {
      label: "24H TRANSACTIONS",
      value: formatNumber(market?.transactions24h),
      detail: "Reported pool transactions",
    },
    {
      label: "CURRENT TOKEN PRICE",
      value: formatPrice(market?.price),
      detail: "USD price per $BLOCK",
    },
  ];

  return (
    <section
      id="market"
      style={{
        padding: "105px 5% 110px",
        background:
          "radial-gradient(ellipse at 50% 0%, rgba(252,211,3,0.075), transparent 55%), #080909",
        borderTop: "1px solid rgba(252,211,3,0.12)",
        borderBottom: "1px solid rgba(252,211,3,0.12)",
      }}
    >
      <div style={{ maxWidth: 1250, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: 48 }}>
          <div className="eyebrow" style={{ justifyContent: "center" }}>
            <span className="eyebrow-line" />
            LIVE BLOCKCHAIN MARKET INTELLIGENCE
            <span className="eyebrow-line" />
          </div>

          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 57px)",
              lineHeight: 1.12,
              margin: "20px 0",
              fontWeight: 800,
            }}
          >
            $BLOCK <span style={{ color: "#FCD303" }}>MARKET TRACKER</span>
          </h2>

          <p
            style={{
              color: "#aaa9a3",
              maxWidth: 680,
              margin: "0 auto",
              lineHeight: 1.8,
              fontSize: 14,
            }}
          >
            Follow $BLOCK market performance, liquidity and trading
            information through our GeckoTerminal market data integration.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 15,
            padding: "17px 20px",
            border: "1px solid rgba(252,211,3,0.2)",
            borderRadius: 12,
            background: "rgba(255,255,255,0.025)",
            marginBottom: 18,
          }}
        >
          <div>
            <div
              style={{
                color: "#f9f8f3",
                fontWeight: 700,
                fontSize: 16,
              }}
            >
              {market?.pair || "$BLOCK / WBNB"}
            </div>
            <div
              style={{
                color: "#92918b",
                fontSize: 11,
                marginTop: 6,
              }}
            >
              BNB SMART CHAIN · PANCAKESWAP V2
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              color: "#c9c7be",
              fontSize: 11,
              letterSpacing: 1,
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: error ? "#e59a36" : "#FCD303",
                boxShadow: "0 0 10px rgba(252,211,3,0.55)",
              }}
            />
            {error ? "DATA CONNECTION ISSUE" : "MARKET DATA CONNECTION"}
          </div>
        </div>

        {loading && !market && (
          <div
            style={{
              padding: 25,
              textAlign: "center",
              color: "#aaa9a3",
              border: "1px solid rgba(252,211,3,0.15)",
              borderRadius: 12,
              marginBottom: 20,
            }}
          >
            CONNECTING TO $BLOCK MARKET DATA...
          </div>
        )}

        {error && (
          <div
            role="status"
            style={{
              padding: 16,
              marginBottom: 20,
              border: "1px solid rgba(220,150,50,0.35)",
              borderRadius: 10,
              color: "#e8bd75",
              fontSize: 13,
            }}
          >
            {error} The chart below may still be available directly from
            GeckoTerminal.
          </div>
        )}

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 14,
            marginBottom: 48,
          }}
        >
          {marketCards.map((card) => (
            <MarketCard
              key={card.label}
              label={card.label}
              value={card.value}
              detail={card.detail}
            />
          ))}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 17,
          }}
        >
          <div>
            <div
              style={{
                color: "#FCD303",
                fontSize: 11,
                letterSpacing: 2,
                marginBottom: 8,
              }}
            >
              GECKOTERMINAL INTEGRATION
            </div>
            <h3
              style={{
                color: "#f9f8f3",
                fontSize: 23,
                margin: 0,
              }}
            >
              $BLOCK PRICE CHART
            </h3>
          </div>

          <a
            href={`https://www.geckoterminal.com/bsc/pools/${POOL}`}
            {...EXTERNAL_LINK_PROPS}
            className="button-outline"
          >
            OPEN GECKOTERMINAL ↗
          </a>
        </div>

        <div
          style={{
            width: "100%",
            height: "clamp(420px, 65vw, 620px)",
            overflow: "hidden",
            border: "1px solid rgba(252,211,3,0.22)",
            borderRadius: 14,
            background: "#101111",
          }}
        >
          <iframe
            title="$BLOCK GeckoTerminal live trading chart"
            src={`https://www.geckoterminal.com/bsc/pools/${POOL}?embed=1&info=0&swaps=0&grayscale=0&light_chart=0`}
            width="100%"
            height="100%"
            style={{
              border: 0,
              display: "block",
            }}
            loading="lazy"
            allow="clipboard-write"
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginTop: 18,
            marginBottom: 28,
            color: "#92918b",
            fontSize: 11,
          }}
        >
          <span>
            DATA SOURCE: GECKOTERMINAL · AUTOMATIC REFRESH: 60 SECONDS
          </span>
          <span>
            {lastUpdated ? `LAST UPDATED: ${lastUpdated}` : "AWAITING UPDATE"}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <a
            href={`https://pancakeswap.finance/swap?outputCurrency=${CONTRACT}`}
            {...EXTERNAL_LINK_PROPS}
            className="button-gold"
          >
            TRADE $BLOCK ↗
          </a>

          <a
            href={`https://bscscan.com/token/${CONTRACT}`}
            {...EXTERNAL_LINK_PROPS}
            className="button-outline"
          >
            VIEW HOLDERS ON BSCSCAN ↗
          </a>

          <a
            href={`https://www.geckoterminal.com/bsc/pools/${POOL}`}
            {...EXTERNAL_LINK_PROPS}
            className="button-outline"
          >
            VIEW MARKET ANALYSIS ↗
          </a>
        </div>

        <p
          style={{
            color: "#77766f",
            fontSize: 11,
            lineHeight: 1.7,
            marginTop: 25,
          }}
        >
          Market information is supplied by GeckoTerminal and may be delayed
          or unavailable. Market capitalization, holder count and transaction
          figures are displayed only when reliable data is available. This
          dashboard is informational and does not constitute financial advice.
        </p>
      </div>
    </section>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyContract() {
    try {
      await navigator.clipboard.writeText(CONTRACT);
      setCopied(true);
      setCopyError(false);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
      setCopyError(true);
      window.setTimeout(() => setCopyError(false), 3000);
    }
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <main>
      <div className="announcement">
        <span className="announcement-dot" />
        BUILDING THE FUTURE OF BLOCKCHAIN INTELLIGENCE
        <span className="announcement-arrow">↗</span>
      </div>

      <header className="navbar">
        <a href="#home" className="brand" onClick={closeMenu}>
          <Image
            src="/images/blockscan-logo.png"
            alt="BLOCKSCAN Logo"
            width={100}
            height={100}
            className="brand-logo"
            priority
          />
          <div className="brand-text">
            BLOCK<span>SCAN</span>
            <small>SCAN • ANALYZE • TRADE • GROW</small>
          </div>
        </a>

        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`nav-links ${menuOpen ? "nav-open" : ""}`}
        >
          <a
            href="/launch"
            onClick={closeMenu}
            style={launchButtonStyle}
          >
            🚀 BLOCK LAUNCH
          </a>

          <a href="#home" onClick={closeMenu}>HOME</a>
          <a href="#market" onClick={closeMenu}>$BLOCK MARKET</a>
          <a href="#utilities" onClick={closeMenu}>UTILITIES</a>
          <a href="#about" onClick={closeMenu}>ABOUT</a>
          <a href="#token" onClick={closeMenu}>$BLOCK TOKEN</a>
          <a
            href={COMMUNITY_LINK}
            {...EXTERNAL_LINK_PROPS}
            className="mobile-community"
            onClick={closeMenu}
          >
            JOIN COMMUNITY ↗
          </a>
        </nav>

        <a
          href={COMMUNITY_LINK}
          {...EXTERNAL_LINK_PROPS}
          className="nav-cta"
        >
          JOIN COMMUNITY ↗
        </a>

        <button
          type="button"
          className="mobile-toggle"
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>

      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            THE BLOCKSCAN ECOSYSTEM
          </div>

          <h1>
            BEYOND
            <br />
            THE <span>BLOCK.</span>
          </h1>

          <p className="hero-description">
            Blockchain intelligence, automated tracking and AI-powered
            utilities. One growing ecosystem designed to make crypto
            smarter, faster and more accessible.
          </p>

          <div className="hero-actions">
            <a href="#utilities" className="button-gold">
              EXPLORE UTILITIES ↗
            </a>
            <a href="#about" className="button-outline">
              DISCOVER BLOCKSCAN
            </a>
          </div>

          <div className="hero-network">
            <span className="network-dot" />
            BUILT ON BNB SMART CHAIN
            <span className="network-divider" />
            <span>POWERED BY $BLOCK</span>
          </div>
        </div>

        <div className="hero-art">
          <div className="hero-glow" />
          <Image
            src="/images/blockscan-robot.png"
            alt="BLOCKSCAN AI Robot Mascot"
            width={900}
            height={1000}
            className="robot-image"
            priority
          />
          <div className="robot-label">
            <span className="live-dot" />
            YOUR BLOCKCHAIN INTELLIGENCE PARTNER
          </div>
        </div>

        <div className="hero-bottom">
          <span>INTELLIGENCE MEETS BLOCKCHAIN</span>
          <span>ESTABLISHING A SMARTER CRYPTO ECOSYSTEM</span>
        </div>
      </section>

      <div className="ticker-strip">
        <span>BLOCKCHAIN INTELLIGENCE</span>
        <i>✦</i>
        <span>AI TECHNOLOGY</span>
        <i>✦</i>
        <span>SMART CONTRACT ANALYSIS</span>
        <i>✦</i>
        <span>COMMUNITY POWER</span>
        <i>✦</i>
        <span>$BLOCK ECOSYSTEM</span>
      </div>

      <BlockMarketTracker />

      <section className="section ecosystem" id="utilities">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE BLOCKSCAN TOOLKIT
            </div>
            <h2>
              POWERFUL TOOLS.
              <br />
              <span>SMARTER CRYPTO.</span>
            </h2>
          </div>

          <p>
            Explore the growing BLOCKSCAN ecosystem. A collection of
            intelligent tools designed to support traders, developers
            and crypto communities.
          </p>
        </div>

        <div className="utility-grid">
          {utilities.map((utility) => (
            <article className="utility-card" key={utility.number}>
              <div className="utility-top">
                <span>UTILITY / {utility.number}</span>
                <span>↗</span>
              </div>

              <div className="utility-icon">
                <span style={{ fontSize: 36 }}>{utility.icon}</span>
              </div>

              <span className="utility-detail">{utility.category}</span>
              <h3>{utility.name}</h3>
              <p>{utility.description}</p>
              <span className="utility-detail">
                STATUS: {utility.status}
              </span>

              <a
                href={utility.link}
                {...EXTERNAL_LINK_PROPS}
                className="utility-action"
              >
                {utility.action} <span>→</span>
              </a>
            </article>
          ))}
        </div>

        <div className="future-utility">
          <div className="future-icon">✧</div>
          <div>
            <span>NOW AVAILABLE</span>
            <h3>BLOCK LAUNCH</h3>
            <p>
              Create and deploy tokens through the BLOCKSCAN ecosystem,
              with an integrated $BLOCK reward mechanism.
            </p>
            <a
              href="/launch"
              style={{
                ...launchButtonStyle,
                marginTop: 14,
              }}
            >
              🚀 OPEN BLOCK LAUNCH →
            </a>
          </div>
          <span className="future-status">LIVE</span>
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="eyebrow">
          <span className="eyebrow-line" />
          GET TO KNOW BLOCKSCAN
          <span className="eyebrow-line" />
        </div>

        <h2>
          MORE THAN A TOKEN.
          <br />
          <span>AN ENTIRE BLOCKCHAIN UTILITY ECOSYSTEM.</span>
        </h2>

        <p>
          BLOCKSCAN is a growing blockchain technology ecosystem
          built to make cryptocurrency smarter, more accessible
          and more efficient through practical tools, intelligent
          automation and AI-powered solutions.
        </p>

        <p>
          Powered by its native ecosystem token, <strong>$BLOCK</strong>,
          BLOCKSCAN is developing a connected suite of utilities
          designed to serve crypto traders, token developers,
          project owners and blockchain communities.
        </p>

        <p>
          Our vision is to move beyond speculation and build
          an ecosystem where technology, innovation and real
          utility work together.
        </p>

        <p>
          We believe the future of crypto belongs to projects
          that build, innovate and deliver solutions people
          can actually use.
        </p>

        <h3 className="about-highlight">
          BLOCKSCAN IS BUILT AROUND ONE MISSION:
          <span>
            BRINGING MORE INTELLIGENCE, TRANSPARENCY AND UTILITY
            TO THE BLOCKCHAIN EXPERIENCE.
          </span>
        </h3>

        <div style={{ marginTop: 85, textAlign: "left" }}>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            UNDERSTANDING OUR TECHNOLOGY
          </div>

          <h2 style={{ textAlign: "left" }}>
            THE BLOCKSCAN
            <br />
            <span>ECOSYSTEM.</span>
          </h2>

          <p style={{ maxWidth: 750 }}>
            Five interconnected utilities. One expanding vision.
            Each product is designed to address a different need
            within the cryptocurrency and blockchain industry.
          </p>
        </div>

        <div className="utility-grid about-utility-grid">
          {aboutUtilities.map((item) => (
            <article
              className="utility-card about-utility-card"
              key={item.number}
            >
              <div className="utility-top">
                <span>BLOCKSCAN / {item.number}</span>
                <span>✦</span>
              </div>

              <span className="utility-detail">{item.subtitle}</span>
              <h3>{item.name}</h3>
              <p><strong>{item.description}</strong></p>
              <p>{item.details}</p>
            </article>
          ))}
        </div>

        <div className="about-token-panel">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            THE POWER BEHIND THE ECOSYSTEM
          </div>

          <h2>
            INTRODUCING <span>$BLOCK</span>
          </h2>

          <p>
            $BLOCK is the native token of the BLOCKSCAN ecosystem.
            It represents the economic foundation around which
            the platform's utilities, community and future
            developments are being built.
          </p>

          <p>
            Our objective is to develop sustainable connections
            between the token and the ecosystem by introducing
            useful platform features, integrated reward mechanisms
            and additional opportunities for community participation.
          </p>

          <p>
            As BLOCKSCAN expands its technology and services,
            $BLOCK is intended to remain at the centre of the ecosystem.
          </p>

          <a href="#token" className="button-gold">
            EXPLORE $BLOCK TOKENOMICS ↗
          </a>
        </div>

        <div className="about-rewards">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            HOLDER REWARD MECHANISM
          </div>

          <h2>
            BNB <span>REWARDS.</span>
          </h2>

          <p>
            One of the features of $BLOCK is its BNB reward mechanism.
            The reward allocation is designed to distribute BNB
            rewards to eligible token holders according to the
            implemented reward contract and its distribution rules.
          </p>

          <p>
            This mechanism is intended to encourage community
            participation and strengthen the connection between
            holding $BLOCK and participating in the ecosystem.
          </p>

          <div className="reward-highlight">
            <span>BNB REWARDS ALLOCATION</span>
            <strong>2%</strong>
            <small>OF EACH TAXED TRANSACTION</small>
          </div>
        </div>

        <div className="about-vision">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            OUR VISION — BUILDING BEYOND SPECULATION
          </div>

          <h2>
            BUILT TO <span>EVOLVE.</span>
            <br />
            DESIGNED TO <span>EXPAND.</span>
          </h2>

          <p>
            BLOCKSCAN is being developed with a long-term approach
            to blockchain innovation. We are focused on building
            technology that can serve real users and solve practical
            problems within the cryptocurrency space.
          </p>

          <div className="about-goals">
            {developmentGoals.map((goal, index) => (
              <div className="about-goal" key={index}>
                <span>✦</span>
                {goal}
              </div>
            ))}
          </div>

          <p>
            We understand that building a meaningful ecosystem takes
            time, continuous development and community participation.
            Our commitment is to keep building, improving and expanding.
          </p>
        </div>

        <div className="about-community">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            JOIN THE BLOCKSCAN MOVEMENT
          </div>

          <h2>
            THE FUTURE OF CRYPTO
            <br />
            IS BUILT ON <span>UTILITY.</span>
          </h2>

          <p>
            The blockchain industry is evolving. We believe the next
            generation of successful crypto ecosystems will be built
            around technology, innovation and real utility.
          </p>

          <p>
            Whether you are a trader looking for better tools,
            a developer building a project, a community owner
            seeking automation or a blockchain enthusiast exploring
            new technology, there is a place for you in the
            BLOCKSCAN ecosystem.
          </p>

          <h3>
            ONE ECOSYSTEM. MULTIPLE UTILITIES.
            <span>ENDLESS POSSIBILITIES.</span>
          </h3>

          <div className="hero-actions" style={{ justifyContent: "center" }}>
            <a
              href={COMMUNITY_LINK}
              {...EXTERNAL_LINK_PROPS}
              className="button-gold"
            >
              JOIN THE BLOCKSCAN COMMUNITY ↗
            </a>

            <a href="#utilities" className="button-outline">
              EXPLORE OUR UTILITIES
            </a>
          </div>
        </div>
      </section>

      <section className="section token-section" id="token">
        <div className="token-layout">
          <div className="token-art">
            <div className="token-glow" />
            <Image
              src="/images/blockscan-logo.png"
              alt="BLOCKSCAN $BLOCK Coin"
              width={850}
              height={850}
              className="token-image"
            />
          </div>

          <div className="token-info">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE ECOSYSTEM TOKEN
            </div>

            <h2>
              MEET <span>$BLOCK</span>
            </h2>

            <p>
              $BLOCK is the native ecosystem token powering the
              BLOCKSCAN vision. Built to support the growth of our
              utilities, community participation and future platform
              developments.
            </p>

            <div className="contract-box">
              <span>OFFICIAL CONTRACT ADDRESS / BNB SMART CHAIN</span>

              <div className="contract-address">
                <code>{CONTRACT}</code>
                <button
                  type="button"
                  onClick={copyContract}
                  aria-label="Copy contract address"
                  title="Copy contract address"
                >
                  {copied ? "✓" : "▣"}
                </button>
              </div>

              <span className="copy-status" aria-live="polite">
                {copied
                  ? "CONTRACT COPIED SUCCESSFULLY"
                  : copyError
                    ? "COPY FAILED — PLEASE COPY THE ADDRESS MANUALLY"
                    : "VERIFY THE CONTRACT BEFORE TRANSACTING"}
              </span>
            </div>

            <div className="hero-actions">
              <a
                href={`https://pancakeswap.finance/swap?outputCurrency=${CONTRACT}`}
                {...EXTERNAL_LINK_PROPS}
                className="button-gold"
              >
                BUY $BLOCK ↗
              </a>

              <a
                href={`https://bscscan.com/token/${CONTRACT}`}
                {...EXTERNAL_LINK_PROPS}
                className="button-outline"
              >
                VIEW ON BSCSCAN ↗
              </a>
            </div>
          </div>
        </div>

        <div className="tokenomics-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            TOKEN INFORMATION
            <span className="eyebrow-line" />
          </div>

          <h2>
            THE <span>$BLOCK</span> TOKENOMICS
          </h2>
        </div>

        <div className="tokenomics-grid">
          <div className="stat-card">
            <span>TOTAL SUPPLY</span>
            <strong>1 QUADRILLION</strong>
          </div>

          <div className="stat-card">
            <span>BUY TAX</span>
            <strong>6%</strong>
          </div>

          <div className="stat-card">
            <span>SELL TAX</span>
            <strong>6%</strong>
          </div>

          <div className="stat-card">
            <span>BNB REWARDS</span>
            <strong>2%</strong>
          </div>

          <div className="stat-card">
            <span>MARKETING + LP</span>
            <strong>2% + 2%</strong>
          </div>
        </div>

        <p className="tokenomics-note">
          Blockchain: BNB Smart Chain. Buy and sell tax: 6% each.
          Allocation: 2% marketing, 2% BNB rewards and
          2% automatic liquidity.
        </p>
      </section>

      <section className="section ai-section">
        <div className="ai-content">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            INTELLIGENCE REDEFINED
          </div>

          <h2>
            INTRODUCING
            <br />
            <span>BLOCKSCAN AI</span>
          </h2>

          <p>
            More than an ordinary chatbot. BLOCKSCAN AI is being
            developed as an intelligent blockchain assistant combining
            contract scanning, AI-powered community moderation and
            automated content creation.
          </p>

          <div className="hero-actions">
            <a
              href="https://t.me/BLOCKSCAN_AI_bot"
              {...EXTERNAL_LINK_PROPS}
              className="button-gold"
            >
              CHAT WITH BLOCKSCAN AI ↗
            </a>
          </div>
        </div>

        <Image
          src="/images/blockscan-robot.png"
          alt="BLOCKSCAN AI Assistant"
          width={750}
          height={850}
          className="ai-robot"
        />
      </section>

      <footer className="footer">
        <div className="footer-main">
          <a href="#home" className="brand">
            <Image
              src="/images/blockscan-logo.png"
              alt="BLOCKSCAN"
              width={100}
              height={100}
              className="brand-logo"
            />

            <div className="brand-text">
              BLOCK<span>SCAN</span>
              <small>SCAN • ANALYZE • TRADE • GROW</small>
            </div>
          </a>

          <p>
            Building a smarter blockchain ecosystem.
            <br />
            One ecosystem. Multiple utilities. Endless possibilities.
          </p>

          <div className="footer-socials">
            <a
              href="https://x.com/BlockScanBSC"
              {...EXTERNAL_LINK_PROPS}
            >
              X / TWITTER ↗
            </a>

            <a
              href={COMMUNITY_LINK}
              {...EXTERNAL_LINK_PROPS}
            >
              TELEGRAM ↗
            </a>

            <a
              href="https://t.me/BLOCKSCAN_AI_bot"
              {...EXTERNAL_LINK_PROPS}
            >
              BLOCKSCAN AI ↗
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 BLOCKSCAN. ALL RIGHTS RESERVED.</span>
          <span>POWERED BY THE $BLOCK ECOSYSTEM</span>
        </div>
      </footer>
    </main>
  );
}
