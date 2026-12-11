import AssistantChat from "./AssistantChat.jsx";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    Wallet,
    ArrowDownLeft,
    ArrowUpRight,
    Send,
    History,
    ShieldCheck,
    Sparkles,
    LogOut,
    CreditCard,
    RefreshCw,
    X,
    CheckCircle2
} from "lucide-react";
import axios from "axios";
import "./Dashboard.css";

const API = "http://localhost:8080";

function formatCurrency(value) {
    return Number(value ?? 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2
    });
}

function Dashboard({ user, onLogout }) {
    const [balance, setBalance] = useState(user.balance ?? 0);
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [operation, setOperation] = useState(null);
    const [amount, setAmount] = useState("");
    const [recipient, setRecipient] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [aiOpen, setAiOpen] = useState(false);

    async function loadDashboard() {
        setLoading(true);

        try {
            const [balanceResponse, historyResponse] = await Promise.all([
                axios.get(`${API}/api/atm/balance`, {
                    withCredentials: true
                }),
                axios.get(`${API}/api/atm/transactions`, {
                    withCredentials: true
                })
            ]);

            setBalance(balanceResponse.data.balance);
            setTransactions(historyResponse.data);
            setError("");
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Could not load banking information. Please refresh."
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
        // Load the signed-in user's account data when the dashboard opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    function openOperation(type) {
        setOperation(type);
        setAmount("");
        setRecipient("");
        setError("");
        setSuccess("");
    }

    async function handleTransaction(e) {
        e.preventDefault();

        if (!amount || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            setError("Enter a valid amount greater than zero.");
            return;
        }

        if (operation === "transfer" && !recipient.trim()) {
            setError("Enter the recipient account ID.");
            return;
        }

        setSubmitting(true);
        setError("");
        setSuccess("");

        try {
            let endpoint = "";
            const body = { amount };

            if (operation === "deposit") {
                endpoint = "/api/atm/deposit";
            } else if (operation === "withdraw") {
                endpoint = "/api/atm/withdraw";
            } else if (operation === "transfer") {
                endpoint = "/api/atm/transfer";
                body.recipientUserId = recipient.trim();
            }

            const response = await axios.post(
                `${API}${endpoint}`,
                body,
                { withCredentials: true }
            );

            setOperation(null);
            setAmount("");
            setRecipient("");
            setSuccess(response.data.message || "Transaction successful!");
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                "Transaction failed. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    }

    const operationDetails = {
        deposit: {
            title: "Deposit Money",
            subtitle: "Add money to your ATMate account.",
            button: "Confirm Deposit",
            icon: ArrowDownLeft
        },
        withdraw: {
            title: "Withdraw Money",
            subtitle: "Withdraw money from your account.",
            button: "Confirm Withdrawal",
            icon: ArrowUpRight
        },
        transfer: {
            title: "Transfer Money",
            subtitle: "Send money to another ATMate account.",
            button: "Confirm Transfer",
            icon: Send
        }
    };

    // These totals are calculated from the transactions in the current
    // in-memory backend session; they are not lifetime account totals.
    const analytics = transactions.reduce(
        (totals, item) => {
            const transactionAmount = Number(item.amount) || 0;

            if (
                item.type === "DEPOSIT" ||
                item.type === "TRANSFER_RECEIVED"
            ) {
                totals.income += transactionAmount;
            }

            if (
                item.type === "WITHDRAWAL" ||
                item.type === "TRANSFER_SENT"
            ) {
                totals.expenses += transactionAmount;
            }

            return totals;
        },
        { income: 0, expenses: 0 }
    );

    const totalFlow = analytics.income + analytics.expenses;
    const incomePercent = totalFlow
        ? (analytics.income / totalFlow) * 100
        : 0;
    const expensePercent = totalFlow
        ? (analytics.expenses / totalFlow) * 100
        : 0;

    return (
        <div className="dashboard-shell">
            <aside className="dashboard-sidebar">
                <a href="#overview" className="dashboard-brand">
                    <span className="brand-icon">A</span>
                    <span>ATM<span className="brand-light">ate</span></span>
                </a>

                <div className="sidebar-label">WORKSPACE</div>

                <nav className="sidebar-navigation">
                    <a href="#overview" className="sidebar-link active">
                        <Wallet size={19} /> Overview
                    </a>
                    <a href="#activity" className="sidebar-link">
                        <History size={19} /> Transactions
                    </a>
                    <a href="#operations" className="sidebar-link">
                        <CreditCard size={19} /> Banking
                    </a>
                    <a href="#assistant" className="sidebar-link">
                        <Sparkles size={19} /> AI Assistant
                    </a>
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-security">
                        <ShieldCheck size={20} />
                        <div>
                            <strong>Account protected</strong>
                            <span>Your banking session is active</span>
                        </div>
                    </div>

                    <button className="logout-button" onClick={onLogout}>
                        <LogOut size={18} /> Log out
                    </button>
                </div>
            </aside>

            <main className="dashboard-main">
                <header className="dashboard-header">
                    <div>
            <span className="dashboard-date">
              YOUR PERSONAL BANKING SPACE
            </span>
                        <h1>Welcome back, {user.holderName}!</h1>
                        <p>Here's what's happening with your account.</p>
                    </div>

                    <div className="profile-circle">
                        {user.holderName?.charAt(0).toUpperCase()}
                    </div>
                </header>

                {error && !operation && (
                    <div className="dashboard-error">{error}</div>
                )}

                {success && (
                    <div className="dashboard-success">
                        <CheckCircle2 size={18} /> {success}
                    </div>
                )}

                {/* Premium balance card with a floating bank-card visual */}
                <section className="dashboard-overview" id="overview">
                    <motion.div
                        className="balance-card premium-balance-card"
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                    >
                        <div className="balance-main-content">
                            <div className="balance-top">
                                <span>AVAILABLE BALANCE</span>
                                <Wallet size={23} />
                            </div>

                            <motion.h2
                                key={String(balance)}
                                initial={{ opacity: 0.5, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.45 }}
                            >
                                {loading ? "Loading..." : formatCurrency(balance)}
                            </motion.h2>

                            <div className="balance-bottom">
                                <div>
                                    <span>ACCOUNT HOLDER</span>
                                    <strong>{user.holderName}</strong>
                                </div>
                                <div>
                                    <span>ACCOUNT ID</span>
                                    <strong>{user.userId}</strong>
                                </div>
                            </div>
                        </div>

                        <motion.div
                            className="balance-card-visual"
                            animate={{ y: [0, -9, 0], rotateY: [-7, 0, -7] }}
                            transition={{
                                duration: 5,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                        >
                            <div className="visual-card-top">
                                <strong>ATM<span>ate</span></strong>
                                <CreditCard size={23} />
                            </div>
                            <div className="visual-chip"><div /></div>
                            <div className="visual-card-number">
                                •••• &nbsp; •••• &nbsp; •••• &nbsp; 2048
                            </div>
                            <div className="visual-card-footer">
                                <span>SMART BANKING</span>
                                <Sparkles size={17} />
                            </div>
                        </motion.div>

                        <div className="balance-decoration" />
                        <div className="balance-glow" />
                    </motion.div>

                    <motion.div
                        className="account-card"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                    >
                        <div className="account-card-icon">
                            <ShieldCheck size={23} />
                        </div>
                        <span>ACCOUNT STATUS</span>
                        <h3>Active</h3>
                        <p>Your demo banking account is currently active.</p>
                        <div className="account-card-footer">
                            <span className="active-dot" />
                            Secure session
                        </div>
                    </motion.div>
                </section>

                {/* Session-based income and expense analytics */}
                <section className="dashboard-section analytics-section">
                    <div className="section-title-row">
                        <div>
                            <span className="section-overline">FINANCIAL OVERVIEW</span>
                            <h2>Your money flow</h2>
                        </div>
                        <span className="analytics-period">Current session</span>
                    </div>

                    <div className="analytics-grid">
                        <motion.div className="analytics-card income-card" whileHover={{ y: -5 }}>
                            <div className="analytics-card-top">
                                <span>Money received</span>
                                <ArrowDownLeft size={20} />
                            </div>
                            <h3>{formatCurrency(analytics.income)}</h3>
                            <span className="analytics-caption">
                Deposits + incoming transfers
              </span>
                            <div className="analytics-bar">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${incomePercent}%` }}
                                    transition={{ duration: 1 }}
                                />
                            </div>
                        </motion.div>

                        <motion.div className="analytics-card expense-card" whileHover={{ y: -5 }}>
                            <div className="analytics-card-top">
                                <span>Money sent</span>
                                <ArrowUpRight size={20} />
                            </div>
                            <h3>{formatCurrency(analytics.expenses)}</h3>
                            <span className="analytics-caption">
                Withdrawals + outgoing transfers
              </span>
                            <div className="analytics-bar">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${expensePercent}%` }}
                                    transition={{ duration: 1 }}
                                />
                            </div>
                        </motion.div>

                        <motion.div className="analytics-card flow-card" whileHover={{ y: -5 }}>
                            <div className="analytics-card-top">
                                <span>Total transaction volume</span>
                                <Wallet size={20} />
                            </div>
                            <h3>{formatCurrency(totalFlow)}</h3>
                            <span className="analytics-caption">
                Total recorded money movement
              </span>
                            <div className="flow-decoration" aria-hidden="true">
                                <span /><span /><span /><span /><span /><span /><span />
                            </div>
                        </motion.div>
                    </div>
                </section>

                <section className="dashboard-section" id="operations">
                    <div className="section-title-row">
                        <div>
                            <span className="section-overline">YOUR BANKING</span>
                            <h2>Banking operations</h2>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={loadDashboard}
                            title="Refresh dashboard"
                            disabled={loading}
                        >
                            <RefreshCw size={17} />
                        </button>
                    </div>

                    <div className="banking-grid">
                        <motion.button
                            className="banking-info operation-card"
                            onClick={() => openOperation("deposit")}
                            whileHover={{ y: -7 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="operation-icon deposit-icon">
                                <ArrowDownLeft size={23} />
                            </div>
                            <h3>Deposit</h3>
                            <p>Add money to your account.</p>
                            <span className="operation-link">Get started →</span>
                        </motion.button>

                        <motion.button
                            className="banking-info operation-card"
                            onClick={() => openOperation("withdraw")}
                            whileHover={{ y: -7 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="operation-icon withdraw-icon">
                                <ArrowUpRight size={23} />
                            </div>
                            <h3>Withdraw</h3>
                            <p>Withdraw money from your account.</p>
                            <span className="operation-link">Get started →</span>
                        </motion.button>

                        <motion.button
                            className="banking-info operation-card"
                            onClick={() => openOperation("transfer")}
                            whileHover={{ y: -7 }}
                            whileTap={{ scale: 0.98 }}
                        >
                            <div className="operation-icon transfer-icon">
                                <Send size={21} />
                            </div>
                            <h3>Transfer</h3>
                            <p>Send money to another account.</p>
                            <span className="operation-link">Get started →</span>
                        </motion.button>
                    </div>
                </section>

                <section className="dashboard-section" id="activity">
                    <div className="section-title-row">
                        <div>
                            <span className="section-overline">ACCOUNT ACTIVITY</span>
                            <h2>Recent transactions</h2>
                        </div>
                        <span className="transaction-count">
              {transactions.length} records
            </span>
                    </div>

                    <div className="transaction-panel">
                        {loading ? (
                            <p className="empty-state">Loading transactions...</p>
                        ) : transactions.length === 0 ? (
                            <div className="empty-state">
                                <History size={28} />
                                <h3>No transactions yet</h3>
                                <p>Your banking activity will appear here.</p>
                            </div>
                        ) : (
                            [...transactions].reverse().map((item) => {
                                const isPositive =
                                    item.type === "DEPOSIT" ||
                                    item.type === "TRANSFER_RECEIVED";

                                return (
                                    <div className="transaction-row" key={item.transactionId}>
                                        <div className="transaction-left">
                                            <div className={`transaction-icon ${isPositive ? "positive" : "negative"}`}>
                                                {isPositive
                                                    ? <ArrowDownLeft size={20} />
                                                    : <ArrowUpRight size={20} />
                                                }
                                            </div>
                                            <div>
                                                <strong>{item.type.replaceAll("_", " ")}</strong>
                                                <span>{item.description}</span>
                                            </div>
                                        </div>

                                        <div className="transaction-right">
                                            <strong className={isPositive ? "positive-amount" : "negative-amount"}>
                                                {isPositive ? "+" : "-"}
                                                {formatCurrency(item.amount)}
                                            </strong>
                                            <span>
                        {new Date(item.timestamp).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short"
                        })}
                      </span>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </section>

                <section className="assistant-preview" id="assistant">
                    <div className="assistant-glow" />
                    <div className="assistant-preview-icon">
                        <Sparkles size={25} />
                    </div>
                    <div>
                        <span>ATMATE AI ASSISTANT</span>
                        <h2>Your banking companion is ready.</h2>
                        <p>
                            Ask questions about your current balance, recent transactions
                            and everyday banking. Java verifies your session before account
                            information is shared with the AI service.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="assistant-chat-cta"
                        onClick={() => setAiOpen(true)}
                    >
                        Chat with ATMate <Sparkles size={17} />
                    </button>
                </section>

                <footer className="dashboard-footer">
                    <span>© 2026 ATMate</span>
                    <span>Banking made conversational.</span>
                </footer>
            </main>

            {/* Deposit, withdrawal and transfer modal */}
            <AnimatePresence>
                {operation && (
                    <motion.div
                        className="transaction-modal-backdrop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => !submitting && setOperation(null)}
                    >
                        <motion.div
                            className="transaction-modal"
                            initial={{ opacity: 0, y: 25, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.95 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="transaction-modal-close"
                                onClick={() => setOperation(null)}
                                disabled={submitting}
                                aria-label="Close"
                            >
                                <X size={20} />
                            </button>

                            <div className="transaction-modal-icon">
                                {(() => {
                                    const Icon = operationDetails[operation].icon;
                                    return <Icon size={25} />;
                                })()}
                            </div>

                            <span className="modal-overline">ATMATE BANKING</span>
                            <h2>{operationDetails[operation].title}</h2>
                            <p>{operationDetails[operation].subtitle}</p>

                            <form onSubmit={handleTransaction}>
                                {operation === "transfer" && (
                                    <>
                                        <label htmlFor="recipient">Recipient account ID</label>
                                        <input
                                            id="recipient"
                                            type="text"
                                            placeholder="Example: USER102"
                                            value={recipient}
                                            onChange={(e) => setRecipient(e.target.value)}
                                            required
                                        />
                                    </>
                                )}

                                <label htmlFor="amount">Amount (₹)</label>
                                <input
                                    id="amount"
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    placeholder="Enter amount"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    required
                                />

                                <div className="modal-balance">
                                    Available balance: {formatCurrency(balance)}
                                </div>

                                {error && <div className="dashboard-error">{error}</div>}

                                <button
                                    type="submit"
                                    className="primary-button modal-submit"
                                    disabled={submitting}
                                >
                                    {submitting ? "Processing..." : operationDetails[operation].button}
                                </button>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Python AI assistant connected through the authenticated Java API. */}
            <AssistantChat
                user={user}
                isOpen={aiOpen}
                onOpenChange={setAiOpen}
            />
        </div>
    );
}

export default Dashboard;
