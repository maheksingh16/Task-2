
import { useState } from "react";
import {
    motion,
    AnimatePresence,
    useReducedMotion
} from "motion/react";

import {
    ArrowUpRight,
    ArrowRight,
    ShieldCheck,
    Sparkles,
    CreditCard,
    LockKeyhole,
    Wallet,
    X
} from "lucide-react";

import axios from "axios";
import Dashboard from "./Dashboard";
import "./App.css";

function App() {
    const [loginOpen, setLoginOpen] = useState(false);
    const [loginMessage, setLoginMessage] = useState("");
    const [userId, setUserId] = useState("");
    const [pin, setPin] = useState("");
    const [currentUser, setCurrentUser] = useState(null);
    const [loginLoading, setLoginLoading] = useState(false);
    const reduceMotion = useReducedMotion();

    const floating = reduceMotion
        ? {}
        : { y: [0, -13, 0], rotate: [-7, -4, -7] };

    const floatingTransition = reduceMotion
        ? { duration: 0 }
        : {
            duration: 5,
            repeat: Infinity,
            ease: "easeInOut"
        };

    // Connect the React login form to the Spring Boot login API.
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoginLoading(true);
        setLoginMessage("");

        try {
            const response = await axios.post(
                "http://localhost:8080/api/auth/login",
                { userId, pin },
                { withCredentials: true }
            );

            setCurrentUser(response.data);
            setLoginOpen(false);
            setPin("");
        } catch (error) {
            setLoginMessage(
                error.response?.data?.error ||
                "Unable to connect to the banking server. Make sure the Spring Boot backend is running."
            );
        } finally {
            setLoginLoading(false);
        }
    };

    // End the server-side session and return to the landing page.
    const handleLogout = async () => {
        try {
            await axios.post(
                "http://localhost:8080/api/auth/logout",
                {},
                { withCredentials: true }
            );

            setCurrentUser(null);
            setUserId("");
            setPin("");
            setLoginMessage("");
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    const openLogin = () => {
        setLoginMessage("");
        setLoginOpen(true);
    };

    // Show the banking dashboard after the backend confirms login.
    if (currentUser) {
        return <Dashboard user={currentUser} onLogout={handleLogout} />;
    }

    return (
        <div className="app-shell">
            {/* Background effects */}
            <div className="ambient ambient-one" />
            <div className="ambient ambient-two" />
            <div className="grid-overlay" />

            {/* Navbar */}
            <header className="navbar">
                <a href="#top" className="brand">
                    <span className="brand-icon">A</span>
                    <span>
            ATM<span className="brand-light">ate</span>
          </span>
                </a>

                <nav className="nav-links">
                    <a href="#features">Features</a>
                    <a href="#security">Security</a>
                    <a href="#about">About</a>
                </nav>

                <button className="nav-login" onClick={openLogin}>
                    Sign in <ArrowUpRight size={16} />
                </button>
            </header>

            {/* Hero */}
            <main id="top">
                <section className="hero">
                    {/* Left content */}
                    <motion.div
                        className="hero-content"
                        initial={reduceMotion ? false : { opacity: 0, x: -35 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.9 }}
                    >
                        <div className="eyebrow">
                            <span className="live-dot" />
                            THE FUTURE OF SMART BANKING
                        </div>

                        <h1>
                            Banking that
                            <br />
                            <span>moves with you.</span>
                        </h1>

                        <p className="hero-description">
                            Meet ATMate. Your money, your transactions, your financial
                            assistant — all in one beautifully simple experience.
                        </p>

                        <div className="hero-buttons">
                            <button className="primary-button" onClick={openLogin}>
                                Explore ATMate
                                <ArrowUpRight size={18} />
                            </button>

                            <a href="#features" className="secondary-button">
                                Discover more
                                <ArrowRight size={17} />
                            </a>
                        </div>

                        <div className="hero-trust">
                            <div className="trust-icon">
                                <ShieldCheck size={19} />
                            </div>
                            <div>
                                <strong>Banking made smarter</strong>
                                <span>Designed around you.</span>
                            </div>
                        </div>
                    </motion.div>

                    {/* Right animated visual */}
                    <div className="hero-visual">
                        <div className="visual-glow" />

                        <motion.div
                            className="orbit orbit-one"
                            animate={reduceMotion ? {} : { rotate: 360 }}
                            transition={{
                                duration: 30,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                        />

                        <motion.div
                            className="orbit orbit-two"
                            animate={reduceMotion ? {} : { rotate: -360 }}
                            transition={{
                                duration: 40,
                                repeat: Infinity,
                                ease: "linear"
                            }}
                        />

                        {/* Floating main banking card */}
                        <motion.div
                            className="bank-card"
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, scale: 0.8, y: 30 }
                            }
                            animate={{ opacity: 1, scale: 1, ...floating }}
                            transition={{
                                opacity: { duration: 1 },
                                scale: { duration: 1 },
                                ...(!reduceMotion
                                    ? {
                                        y: floatingTransition,
                                        rotate: floatingTransition
                                    }
                                    : {})
                            }}
                            whileHover={reduceMotion ? {} : { scale: 1.04 }}
                        >
                            <div className="card-shine" />

                            <div className="card-top">
                                <div className="card-brand">
                                    ATM<span>ate</span>
                                </div>
                                <CreditCard size={27} />
                            </div>

                            <div className="card-chip">
                                <div className="chip-line" />
                            </div>

                            <div className="card-number">
                                •••• &nbsp; •••• &nbsp; •••• &nbsp; 2048
                            </div>

                            <div className="card-bottom">
                                <div>
                                    <span>CARD HOLDER</span>
                                    <strong>YOUR NAME</strong>
                                </div>
                                <div className="card-type">ATM</div>
                            </div>
                        </motion.div>

                        {/* Floating AI assistant tile */}
                        <motion.div
                            className="floating-tile ai-tile"
                            animate={
                                reduceMotion
                                    ? {}
                                    : { y: [0, -12, 0], x: [0, 5, 0] }
                            }
                            transition={{
                                duration: 4,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <div className="tile-icon ai-icon">
                                <Sparkles size={20} />
                            </div>
                            <div>
                                <strong>ATMate AI</strong>
                                <span>Always here to help</span>
                            </div>
                            <span className="tile-status" />
                        </motion.div>

                        {/* Floating security tile */}
                        <motion.div
                            className="floating-tile security-tile"
                            animate={reduceMotion ? {} : { y: [0, 10, 0] }}
                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <div className="tile-icon security-icon">
                                <LockKeyhole size={19} />
                            </div>
                            <div>
                                <strong>Secure banking</strong>
                                <span>Your control. Your money.</span>
                            </div>
                        </motion.div>

                        <motion.div
                            className="small-orb"
                            animate={
                                reduceMotion
                                    ? {}
                                    : { y: [0, -18, 0], rotate: [0, 90, 180] }
                            }
                            transition={{ duration: 7, repeat: Infinity }}
                        >
                            ✦
                        </motion.div>
                    </div>
                </section>

                {/* Features */}
                <section className="features-section" id="features">
                    <div className="section-heading">
                        <span>BUILT FOR YOUR EVERYDAY</span>
                        <h2>
                            Everything you need. <em>One experience.</em>
                        </h2>
                        <p>
                            Take control of your money with simple, intelligent banking
                            tools.
                        </p>
                    </div>

                    <div className="feature-grid">
                        {[
                            {
                                icon: Wallet,
                                title: "Smart Transactions",
                                description:
                                    "Deposit, withdraw and transfer money with ease."
                            },
                            {
                                icon: ShieldCheck,
                                title: "Security First",
                                description:
                                    "Account authentication and protected banking operations."
                            },
                            {
                                icon: Sparkles,
                                title: "AI Banking Assistant",
                                description:
                                    "Get help understanding your account and transactions."
                            }
                        ].map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.article
                                    className="feature-card"
                                    key={feature.title}
                                    initial={
                                        reduceMotion ? false : { opacity: 0, y: 30 }
                                    }
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.2 }}
                                    transition={{ duration: 0.6, delay: index * 0.15 }}
                                    whileHover={reduceMotion ? {} : { y: -7 }}
                                >
                                    <div className="feature-icon">
                                        <Icon size={23} />
                                    </div>
                                    <h3>{feature.title}</h3>
                                    <p>{feature.description}</p>
                                    <ArrowUpRight className="feature-arrow" size={19} />
                                </motion.article>
                            );
                        })}
                    </div>
                </section>

                {/* Security and about */}
                <section className="bottom-section" id="security">
                    <div>
                        <ShieldCheck size={22} />
                        <span>Thoughtful design. Secure operations.</span>
                    </div>
                    <a href="#about" id="about">
                        Meet ATMate <ArrowUpRight size={15} />
                    </a>
                </section>
            </main>

            <footer className="footer">
                <span>© 2026 ATMate</span>
                <span>Banking made conversational.</span>
            </footer>

            {/* Login modal */}
            <AnimatePresence>
                {loginOpen && (
                    <motion.div
                        className="modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setLoginOpen(false)}
                    >
                        <motion.div
                            className="login-modal"
                            initial={
                                reduceMotion
                                    ? false
                                    : { opacity: 0, y: 25, scale: 0.95 }
                            }
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="close-modal"
                                onClick={() => setLoginOpen(false)}
                                aria-label="Close login"
                            >
                                <X size={20} />
                            </button>

                            <div className="modal-logo">
                                <span className="brand-icon">A</span>
                            </div>

                            <h2>Welcome back.</h2>
                            <p>Sign in to your ATMate account.</p>

                            <form onSubmit={handleLogin}>
                                <label htmlFor="userId">Account ID</label>
                                <input
                                    id="userId"
                                    type="text"
                                    placeholder="Enter your user ID"
                                    value={userId}
                                    onChange={(e) => setUserId(e.target.value)}
                                    autoComplete="username"
                                    required
                                />

                                <label htmlFor="pin">ATM PIN</label>
                                <input
                                    id="pin"
                                    type="password"
                                    placeholder="Enter your PIN"
                                    maxLength={4}
                                    inputMode="numeric"
                                    pattern="[0-9]{4}"
                                    value={pin}
                                    onChange={(e) => setPin(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="submit"
                                    className="primary-button modal-submit"
                                    disabled={loginLoading}
                                >
                                    {loginLoading ? "Signing in..." : "Continue"}
                                    <ArrowRight size={17} />
                                </button>
                            </form>

                            {loginMessage && (
                                <p className="login-message" role="alert">
                                    {loginMessage}
                                </p>
                            )}

                            <span className="modal-note">
                Secure banking starts with you.
              </span>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

export default App;
