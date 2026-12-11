import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";
import axios from "axios";
import "./AssistantChat.css";

const API = "http://localhost:8080";

const QUICK_QUESTIONS = [
    "What is my current balance?",
    "Summarise my recent transactions",
    "How do I transfer money?"
];

export default function AssistantChat({ user, isOpen, onOpenChange }) {
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [messages, setMessages] = useState(() => [
        {
            role: "assistant",
            content: `Hey ${user?.holderName || "there"}! I'm ATMate, your AI banking assistant. Ask me about your balance, recent transactions or everyday banking.`
        }
    ]);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, loading, isOpen]);

    async function sendMessage(event) {
        event?.preventDefault();

        const message = input.trim();
        if (!message || loading) return;

        setMessages((previous) => [
            ...previous,
            { role: "user", content: message }
        ]);
        setInput("");
        setLoading(true);

        try {
            // Send only the question. Java reads the authenticated account
            // from the HttpSession and supplies trusted account context.
            const response = await axios.post(
                `${API}/api/chat/message`,
                { message },
                { withCredentials: true, timeout: 60000 }
            );

            setMessages((previous) => [
                ...previous,
                {
                    role: "assistant",
                    content: response.data.reply ||
                        "I couldn't generate a response. Please try again."
                }
            ]);
        } catch (error) {
            const status = error.response?.status;
            let errorMessage =
                error.response?.data?.error ||
                error.response?.data?.message;

            if (status === 401) {
                errorMessage = "Your session has expired. Please log in again.";
            } else if (!errorMessage &&
                (status === 502 || error.code === "ECONNABORTED")) {
                errorMessage =
                    "The AI service is unavailable or taking too long. Check that the Python service is running.";
            } else if (!errorMessage) {
                errorMessage = "I couldn't connect to ATMate. Please try again.";
            }

            setMessages((previous) => [
                ...previous,
                { role: "assistant", content: errorMessage }
            ]);
        } finally {
            setLoading(false);
        }
    }

    function chooseQuestion(question) {
        setInput(question);
    }

    return (
        <div className="atm-chat-widget">
            <AnimatePresence>
                {isOpen && (
                    <motion.section
                        className="atm-chat-panel"
                        initial={{ opacity: 0, y: 20, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 16, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        aria-label="ATMate AI chat"
                    >
                        <header className="atm-chat-header">
                            <div className="atm-chat-brand">
                                <div className="atm-chat-avatar">
                                    <Bot size={22} />
                                </div>
                                <div>
                                    <strong>ATMate AI</strong>
                                    <span>
                                        <i className="atm-chat-online-dot" />
                                        Banking assistant
                                    </span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="atm-chat-close"
                                onClick={() => onOpenChange(false)}
                                aria-label="Close assistant"
                            >
                                <X size={19} />
                            </button>
                        </header>

                        <div className="atm-chat-body">
                            <div className="atm-chat-intro">
                                <Sparkles size={15} />
                                Your personal banking companion
                            </div>

                            {messages.map((message, index) => (
                                <div
                                    key={`${index}-${message.role}`}
                                    className={`atm-chat-message ${
                                        message.role === "user"
                                            ? "atm-chat-user"
                                            : "atm-chat-assistant"
                                    }`}
                                >
                                    {message.content}
                                </div>
                            ))}

                            {messages.length === 1 && (
                                <div className="atm-chat-suggestions">
                                    <span>TRY ASKING</span>
                                    {QUICK_QUESTIONS.map((question) => (
                                        <button
                                            type="button"
                                            key={question}
                                            onClick={() => chooseQuestion(question)}
                                        >
                                            {question}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {loading && (
                                <div className="atm-chat-message atm-chat-assistant atm-chat-thinking">
                                    ATMate is thinking...
                                </div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        <form className="atm-chat-form" onSubmit={sendMessage}>
                            <input
                                type="text"
                                value={input}
                                onChange={(event) => setInput(event.target.value)}
                                placeholder="Ask ATMate something..."
                                maxLength={2000}
                                disabled={loading}
                                aria-label="Message ATMate"
                            />
                            <button
                                type="submit"
                                disabled={!input.trim() || loading}
                                aria-label="Send message"
                            >
                                <Send size={18} />
                            </button>
                        </form>

                        <p className="atm-chat-disclaimer">
                            AI can make mistakes. Never share your PIN or password.
                        </p>
                    </motion.section>
                )}
            </AnimatePresence>

            <motion.button
                type="button"
                className="atm-chat-launcher"
                onClick={() => onOpenChange(!isOpen)}
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                aria-label={isOpen ? "Close ATMate assistant" : "Open ATMate assistant"}
            >
                {isOpen ? <X size={23} /> : <MessageCircle size={24} />}
            </motion.button>
        </div>
    );
}
