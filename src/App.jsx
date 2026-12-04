import { useEffect, useRef, useState } from "react";
import "./App.css";

// Use only an address you really control. Visitors will write to it.
const CONTACT_EMAIL = "contact@annacoin.in";
const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

// Test-network design values. If the reward or block time changes, change them here.
const BLOCK_REWARD = 10;
const BLOCKS_PER_YEAR = (86400 / 5) * 365; // 5-second block target
const INITIAL_SUPPLY = 1000000000;

const NAV = [
  ["Why ANNA", "#why-anna"],
  ["Technology", "#technology"],
  ["Network", "#tokenomics"],
  ["Roadmap", "#roadmap"],
  ["FAQ", "#faq"],
  ["Support", "#onboarding"]
];

const BENEFITS_BY_ROLE = {
  holders: [
    {
      title: "Your keys, your coins",
      desc: "Wallet keys stay on your own device. We never ask for them and never hold your coins for you."
    },
    {
      title: "No transaction fees",
      desc: "Transfers carry no network fee, so the full amount you send is the amount that arrives."
    },
    {
      title: "Rules you can read first",
      desc: "Supply, block reward, and issuance rules are published clearly so you can evaluate the network with full transparency."
    }
  ],
  builders: [
    {
      title: "Fee-free small payments",
      desc: "With no per-transaction fee, small payments and rewards are practical to build into an app or a shop."
    },
    {
      title: "Payments anyone can verify",
      desc: "The chain is public. Any payment can be checked by anyone directly on the ledger."
    },
    {
      title: "Familiar developer tools",
      desc: "Built on Hyperledger Besu, an Ethereum-compatible client, so standard developer tools work seamlessly."
    }
  ]
};

const TECH = [
  {
    title: "A public, ordered ledger",
    desc: "Every transfer is recorded in sequence in blocks that anyone can read, so balances and history can be audited."
  },
  {
    title: "Five validators, QBFT consensus",
    desc: "Five validators take turns producing blocks and vote on each one, keeping block production resilient when a node goes offline and resuming smoothly."
  },
  {
    title: "Signed transactions",
    desc: "Each transfer carries a cryptographic signature from the sender's key, so the network can check who authorised it."
  }
];

const SIM_STEPS = [
  "Step 1: Your wallet signs a 250 ANNA transfer with your key. The key stays on your device.",
  "Step 2: The signed transfer is broadcast to the validators.",
  "Step 3: The validators vote on the next block using QBFT consensus.",
  "Step 4: The block is finalized and the transfer is confirmed."
];

const ROADMAP = [
  {
    phase: "Core",
    title: "Five-validator consensus network",
    desc: "Five known validators coordinate block production, voting, sync, and fault recovery.",
    done: true
  },
  {
    phase: "Core",
    title: "Native ANNA monetary rules",
    desc: "Zero-fee transfer rules, block rewards, and supply structure defined at the protocol level.",
    done: true
  },
  {
    phase: "Layer",
    title: "Governance and multi-approval controls",
    desc: "Multi-party approval workflows for treasury actions, validator changes, and protocol updates.",
    done: true
  },
  {
    phase: "Layer",
    title: "Wallet and operational applications",
    desc: "Dedicated wallet and management interfaces built for smooth everyday interaction.",
    done: false
  },
  {
    phase: "Rollout",
    title: "Open network environment",
    desc: "Public environment for broader verification, developer testing, and community onboarding.",
    done: false
  },
  {
    phase: "Rollout",
    title: "Security and compliance verification",
    desc: "Structured technical and regulatory checks across operating regions.",
    done: false
  },
  {
    phase: "Release",
    title: "Full network availability",
    desc: "Complete production rollout following verification and ecosystem readiness.",
    done: false
  }
];

const FAQS = [
  {
    q: "What is ANNA Coin?",
    a: "ANNA is the native coin of its own blockchain network, built for zero-fee transfers, public ledger verification, and shared governance."
  },
  {
    q: "How do zero-fee transfers work?",
    a: "Standard transfers on the network carry no per-transaction fee, so the full amount sent arrives directly at the destination."
  },
  {
    q: "Who holds wallet keys and funds?",
    a: "Users keep control of their own wallet keys on their own device. ANNA does not ask for private keys or hold user balances on their behalf."
  },
  {
    q: "How does block validation work?",
    a: "Known validators coordinate block production and voting using QBFT consensus, recording an ordered, auditable ledger of transactions."
  },
  {
    q: "Can builders and apps integrate with ANNA?",
    a: "Yes. The architecture is designed around an Ethereum-compatible client (Hyperledger Besu) so familiar developer tools, apps, and payment flows can connect cleanly."
  },
  {
    q: "How do I join the waitlist or contact the team?",
    a: "Click Join the waitlist at the top or hero section to register your email, or use the Support section below to send a direct message."
  }
];

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [roleTab, setRoleTab] = useState("holders");
  const [yearsInput, setYearsInput] = useState("5");
  const [copied, setCopied] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [waitlistSource, setWaitlistSource] = useState("hero");
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [waitlistStatus, setWaitlistStatus] = useState("");
  const [waitlistError, setWaitlistError] = useState("");
  const [waitlistSending, setWaitlistSending] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [sending, setSending] = useState(false);

  const [simLogs, setSimLogs] = useState([
    "Press the button to walk through how a transfer moves across the network."
  ]);
  const [simRunning, setSimRunning] = useState(false);
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") setWaitlistOpen(false);
    }
    if (waitlistOpen) {
      window.addEventListener("keydown", onKeyDown);
      return () => window.removeEventListener("keydown", onKeyDown);
    }
  }, [waitlistOpen]);

  const years = Math.min(50, Math.max(0, Number(yearsInput) || 0));
  const newCoins = years * BLOCKS_PER_YEAR * BLOCK_REWARD;
  const percentOfInitial = (newCoins / INITIAL_SUPPLY) * 100;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function openWaitlistModal(source) {
    setWaitlistSource(source);
    setWaitlistStatus("");
    setWaitlistError("");
    setWaitlistOpen(true);
  }

  async function handleWaitlistSubmit(e) {
    e.preventDefault();
    setWaitlistStatus("");
    setWaitlistError("");

    if (!waitlistEmail.trim()) {
      setWaitlistError("Please enter your email.");
      return;
    }

    setWaitlistSending(true);
    try {
      const res = await fetch(`${API_BASE}/api/waitlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: waitlistEmail.trim(),
          source: waitlistSource,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setWaitlistError(data.error || "Could not join the waitlist.");
      } else {
        setWaitlistStatus(data.message || "You're on the waitlist.");
        setWaitlistEmail("");
      }
    } catch {
      setWaitlistError("Unable to reach the server right now. Please try again in a moment.");
    } finally {
      setWaitlistSending(false);
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    setSending(true);
    setFormStatus("");

    try {
      const res = await fetch(`${API_BASE}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          comment,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setFormStatus(data.message || "Saved! Your message has been stored.");
        setName("");
        setEmail("");
        setComment("");
      } else {
        setFormStatus(data.error || "Could not save message.");
      }
    } catch {
      setFormStatus("Unable to reach the server right now. Please try again in a moment.");
    }

    setSending(false);
  }

  function runIllustration() {
    if (simRunning) return;

    setSimRunning(true);
    setSimLogs([SIM_STEPS[0]]);

    SIM_STEPS.slice(1).forEach((line, index) => {
      timers.current.push(
        setTimeout(() => {
          setSimLogs((prev) => [...prev, line]);
          if (index === SIM_STEPS.length - 2) setSimRunning(false);
        }, (index + 1) * 600)
      );
    });
  }

  return (
    <div className="app-shell">
      <header className="navbar">
        <div className="navbar-inner">
          <a href="#home" className="brand">
            <span className="brand-coin-wrap">
            <img src={`${import.meta.env.BASE_URL}anna-favicon.png`} alt="ANNA Coin emblem" className="brand-coin-img" />
            </span>
            <span className="brand-text">
              ANNA <span>COIN</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary Navigation">
            {NAV.map(([label, href]) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={() => openWaitlistModal("navbar")}
            >
              Join the waitlist
            </button>
            <button
              type="button"
              className="menu-toggle"
              aria-label="Toggle navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((v) => !v)}
            >
              {menuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="mobile-menu">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
          </div>
        )}
      </header>

      <main>
        <section className="hero hover-section" id="home">
          <div className="container hero-grid">
            <div>
              <h1>
                A Purpose-Built <span className="hero-gradient-text">Digital Currency</span>,
                Built in the Open
              </h1>

              <p>
                ANNA Coin is a native coin on its own blockchain, designed for
                zero-fee transfers, public verification and shared control. It
                is in development, and this page tells you exactly what exists
                and what does not.
              </p>

              <div className="hero-cta-row">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => openWaitlistModal("hero")}
                >
                  Join the waitlist
                </button>
              </div>
            </div>

            <div className="hero-visual">
              <div className="orbit-stage">
                <div className="orbit-ring orbit-outer" />
                <div className="orbit-ring orbit-inner" />
                <div className="coin-stage">
  <img
    src={`${import.meta.env.BASE_URL}anna-favicon.png`}
    alt="ANNA Coin emblem"
    className="coin-image"
  />
</div>
              </div>
              <div className="coin-pill">
                <span className="status-dot" />
                <span>Native coin, own blockchain</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section hover-section" id="why-anna">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Why ANNA</div>
              <h2>What ANNA is designed to give you</h2>
              <p className="section-sub">
                These are design goals and test-network results, not promises
                about price or returns.
              </p>
            </div>

            <div className="tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={roleTab === "holders"}
                className={`tab-btn ${roleTab === "holders" ? "active" : ""}`}
                onClick={() => setRoleTab("holders")}
              >
                For users
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={roleTab === "builders"}
                className={`tab-btn ${roleTab === "builders" ? "active" : ""}`}
                onClick={() => setRoleTab("builders")}
              >
                For builders and merchants
              </button>
            </div>

            <div className="grid-3">
              {BENEFITS_BY_ROLE[roleTab].map((card) => (
                <article className="card hover-lift" key={card.title}>
                  <h3>{card.title}</h3>
                  <p>{card.desc}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section hover-section" id="technology">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Technology</div>
              <h2>Built for transparent transfers</h2>
              <p className="section-sub">
                A public ledger, a small set of known validators and signed
                transactions.
              </p>
            </div>

            <div className="grid-3" style={{ marginBottom: 24 }}>
              {TECH.map((item) => (
                <article className="card hover-lift" key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </article>
              ))}
            </div>

            <div className="sim-box hover-lift">
              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <div>
                  <h3 className="font-display">How a transfer works</h3>
                  <p style={{ color: "var(--silver-300)", fontSize: "0.92rem" }}>
                    An illustration of the steps. It does not use a live network.
                  </p>
                </div>
                <button type="button" className="btn-primary" onClick={runIllustration} disabled={simRunning}>
                  {simRunning ? "Running..." : "Show the steps"}
                </button>
              </div>

              <div className="sim-log" aria-live="polite">
                {simLogs.map((line, idx) => (
                  <div key={idx}>{line}</div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section hover-section" id="tokenomics">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Network &amp; Utility</div>
              <h2>Designed for everyday reliability</h2>
              <p className="section-sub">
                Core network parameters structured for predictable performance,
                zero-fee transfers, and clear accountability.
              </p>
            </div>

            <div className="grid-3">
              <article className="card hover-lift">
                <h3>Zero-fee transfers</h3>
                <p>
                  Send and receive ANNA without per-transaction network fees
                  getting in the way of everyday payments.
                </p>
              </article>

              <article className="card hover-lift">
                <h3>Fast 5-second blocks</h3>
                <p>
                  Validator consensus keeps block production steady on a
                  5-second target with clear block-level finality.
                </p>
              </article>

              <article className="card hover-lift">
                <h3>Ready for app integration</h3>
                <p>
                  Structured for wallets, rewards, and merchant flows that
                  benefit from low friction and public verification.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section hover-section" id="roadmap">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">Roadmap</div>
              <h2>Where we are, honestly</h2>
              <p className="section-sub">
                What has been tested, what is being designed, and what comes
                after. No launch date has been set.
              </p>
            </div>

            <div className="roadmap-list">
              {ROADMAP.map((item) => (
                <div className="roadmap-item hover-lift" key={item.title}>
                  <div>
                    <div className="font-mono" style={{ color: "var(--emerald-400)", fontSize: "0.82rem" }}>
                      {item.phase}
                    </div>
                    <h3 className="font-display" style={{ margin: "4px 0" }}>{item.title}</h3>
                    <p style={{ color: "var(--silver-300)", fontSize: "0.92rem" }}>{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section hover-section" id="faq">
          <div className="container">
            <div className="section-header">
              <div className="section-tag">FAQ</div>
              <h2>Straight answers</h2>
            </div>

            <div className="faq-list">
              {FAQS.map((item, index) => {
                const isOpen = openFaq === index;

                return (
                  <div className="faq-item hover-lift" key={item.q}>
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    >
                      <span>{item.q}</span>
                      <span>{isOpen ? "−" : "+"}</span>
                    </button>
                    {isOpen && <div className="faq-answer">{item.a}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section hover-section" id="onboarding">
          <div className="container">
            <div className="card hover-lift">
              <div className="section-tag">Support</div>
              <h2 className="font-display">Contact &amp; Support</h2>
              <p>
                Have a question or need help? Leave your name, email, and
                message below and we will store it for review.
              </p>

              <form onSubmit={handleContactSubmit} className="contact-form" style={{ marginTop: 18 }}>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <input
                  type="email"
                  className="input-field"
                  placeholder="Your Email (name@gmail.com)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <textarea
                  rows="4"
                  className="input-field"
                  placeholder="Your comment or support message..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  required
                />

                <div>
                  <button type="submit" className="btn-primary" disabled={sending}>
                    {sending ? "Sending..." : "Send Message"}
                  </button>
                </div>

                {formStatus && (
                  <p className="fine-print" style={{ color: "var(--emerald-400)" }}>
                    {formStatus}
                  </p>
                )}
              </form>

              <div className="contact-bar" style={{ marginTop: 20 }}>
                <div className="font-mono" style={{ fontSize: "0.95rem", color: "var(--emerald-400)" }}>
                  {CONTACT_EMAIL}
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button type="button" className="btn-secondary" onClick={copyEmail}>
                    {copied ? "Copied ✓" : "Copy email"}
                  </button>
                  <a href={`mailto:${CONTACT_EMAIL}?subject=ANNA%20Coin%20support`} className="btn-primary">
                    Email the team
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {waitlistOpen && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="waitlist-modal-title"
          onClick={() => setWaitlistOpen(false)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 id="waitlist-modal-title" className="font-display">Join the waitlist</h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close waitlist modal"
                onClick={() => setWaitlistOpen(false)}
              >
                ✕
              </button>
            </div>

            <p style={{ color: "var(--silver-300)", fontSize: "0.92rem", marginBottom: 14 }}>
              Enter your email to register for ANNA Coin updates.
            </p>

            <form onSubmit={handleWaitlistSubmit}>
              <input
                type="email"
                className="input-field"
                placeholder="Enter your email (name@gmail.com)"
                value={waitlistEmail}
                onChange={(e) => setWaitlistEmail(e.target.value)}
                autoFocus
                required
              />

              <button
                type="submit"
                className="btn-primary"
                disabled={waitlistSending}
                style={{ width: "100%", marginTop: 12 }}
              >
                {waitlistSending ? "Joining..." : "Join Waitlist"}
              </button>

              {waitlistStatus && (
                <p className="fine-print" style={{ color: "var(--emerald-400)" }}>
                  {waitlistStatus}
                </p>
              )}
              {waitlistError && (
                <p className="fine-print" style={{ color: "#f87171" }}>
                  {waitlistError}
                </p>
              )}
            </form>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <div>© {new Date().getFullYear()} ANNA Coin. All rights reserved.</div>
          <div>
            <a href="#home" style={{ color: "var(--silver-300)", textDecoration: "none" }}>Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}