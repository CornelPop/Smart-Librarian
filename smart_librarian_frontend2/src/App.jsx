import React, {useState, useEffect, useRef} from "react";
import {motion} from "framer-motion";
import SpeakButton from "./components/SpeakButton.jsx";

function App() {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [username] = useState("demo_user");
    const [chatHistory, setChatHistory] = useState([]);
    const [currentChatId, setCurrentChatId] = useState(null);
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [listening, setListening] = useState(false);
    const recognitionRef = useRef(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            console.warn("Speech Recognition API not supported in this browser.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.continuous = false;

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
        };

        recognition.onend = () => setListening(false);

        recognitionRef.current = recognition;
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) return;
        if (listening) {
            recognitionRef.current.stop();
            setListening(false);
        } else {
            recognitionRef.current.start();
            setListening(true);
        }
    };


    const mockChatHistory = [
        {
            id: 1,
            title: "Science Fiction Recommendations",
            lastMessage: "Looking for some good sci-fi books",
            timestamp: "2h ago"
        },
        {
            id: 2,
            title: "Mystery Novels Discussion",
            lastMessage: "What are your thoughts on Agatha Christie?",
            timestamp: "1d ago"
        },
        {id: 3, title: "Historical Fiction Query", lastMessage: "Books about World War II", timestamp: "3d ago"},
        {id: 4, title: "Fantasy Book Series", lastMessage: "Epic fantasy like Lord of the Rings", timestamp: "1w ago"},
    ];

    const sendMessage = async () => {
        if (!input.trim()) return;

        const newMessage = {sender: "user", text: input};
        setMessages((prev) => [...prev, newMessage]);

        try {
            setInput("Wait...");
            const response = await fetch("http://localhost:8000/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({username, question: input})
            });

            if (!response.ok) throw new Error("Failed to fetch");

            const data = await response.json();

            setMessages(prev => [
                ...prev,
                {sender: "bot", text: `${data.recommendation}\n\n📖 ${data.summary}`}
            ]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [
                ...prev,
                {sender: "bot", text: "Sorry, I encountered an error. Please try again."}
            ]);
        }

        setInput("");
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    const startNewChat = () => {
        setMessages([]);
        setCurrentChatId(null);
    };

    const selectChat = (chatId) => {
        setCurrentChatId(chatId);
        // In a real app, you'd load the messages for this chat
        setMessages([
            {sender: "user", text: "Sample message from selected chat"},
            {sender: "bot", text: "This would be the conversation history for the selected chat."}
        ]);
    };

    useEffect(() => {
        setChatHistory(mockChatHistory);
    }, []);

    return (
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <div
                className={`${sidebarOpen ? 'w-80' : 'w-0'} transition-all duration-300 overflow-hidden bg-gray-100 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col`}>
                {/* Sidebar Header */}
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <button
                        onClick={startNewChat}
                        className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
                    >
                        <span className="text-lg">+</span>
                        <span className="font-medium">New Chat</span>
                    </button>
                </div>

                {/* Chat History */}
                <div className="flex-1 overflow-y-auto p-2">
                    <div className="space-y-1">
                        {chatHistory.map((chat) => (
                            <button
                                key={chat.id}
                                onClick={() => selectChat(chat.id)}
                                className={`w-full text-left p-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors group ${
                                    currentChatId === chat.id ? 'bg-gray-200 dark:bg-gray-700' : ''
                                }`}
                            >
                                <div className="flex items-start gap-3">
                                    <span className="text-gray-500 dark:text-gray-400 mt-1">💬</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">
                                            {chat.title}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate mt-1">
                                            {chat.lastMessage}
                                        </div>
                                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                            {chat.timestamp}
                                        </div>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* User Info */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-sm font-medium">
                                {username.charAt(0).toUpperCase()}
                            </span>
                        </div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{username}</span>
                    </div>
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <span className="text-xl">{sidebarOpen ? '✕' : '☰'}</span>
                        </button>
                        <div className="flex items-center gap-2">
                            <span className="text-blue-500 text-2xl">📚</span>
                            <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
                                Smart Librarian
                            </h1>
                        </div>
                    </div>
                </div>

                {/* Messages Area */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.length === 0 ? (
                        <div
                            className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400">
                            <div className="text-6xl mb-4 opacity-50">📚</div>
                            <h2 className="text-2xl font-medium mb-2">Welcome to Smart Librarian</h2>
                            <p className="text-center max-w-md">
                                Ask me about books, get recommendations, or discuss literature.
                                I'm here to help you discover your next great read!
                            </p>
                        </div>
                    ) : (
                        messages.map((message, index) => (
                            <div
                                key={index}
                                className={`flex gap-4 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                            >
                                {message.sender === "bot" && (
                                    <div
                                        className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                                        <span className="text-white text-sm">📚</span>
                                    </div>
                                )}
                                <div
                                    className={`max-w-3xl p-4 rounded-2xl ${
                                        message.sender === "user"
                                            ? "bg-blue-500 text-white ml-auto"
                                            : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                                    }`}
                                >
                                    <div className="whitespace-pre-wrap text-sm leading-relaxed">
                                        {message.text}
                                    </div>
                                    {message.sender === "bot" && <div className="mt-3">
                                        <SpeakButton text={message.text}/>
                                    </div>}
                                </div>
                                {message.sender === "user" && (
                                    <div
                                        className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center flex-shrink-0">
                                        <span className="text-white text-sm font-medium">
                                            {username.charAt(0).toUpperCase()}
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>

                {/* Input Area */}
                <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
                    <div className="max-w-4xl mx-auto">
                        <div className="flex gap-3 items-end">
                            <div className="flex-1 relative">
                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyPress={handleKeyPress}
                                    placeholder="Ask about books, get recommendations..."
                                    className="w-full p-4 pr-12 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-gray-100 max-h-32"
                                    rows={1}
                                    style={{minHeight: '52px'}}
                                />
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 transform flex gap-2">
                                    <motion.button
                                        onClick={toggleListening}
                                        whileTap={{ scale: 0.9 }}
                                        className={`p-2 rounded-xl text-white transition-colors ${
                                            listening ? "bg-red-500" : "bg-gray-400 hover:bg-gray-500"
                                        }`}
                                        title={listening ? "Stop voice input" : "Start voice input"}
                                    >
                                        {listening ? "🛑" : "🎤"}
                                    </motion.button>

                                    <motion.button
                                        onClick={sendMessage}
                                        disabled={!input.trim()}
                                        whileTap={{ scale: 1.05 }}
                                        whileHover={{ scale: input.trim() ? 1.03 : 1 }}
                                        className={`p-2 rounded-xl text-white transition-colors ${
                                            input.trim()
                                                ? "bg-blue-500 hover:bg-blue-600"
                                                : "bg-gray-300 cursor-not-allowed"
                                        }`}
                                    >
                                        ➤
                                    </motion.button>
                                </div>

                            </div>
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                            Press Enter to send, Shift+Enter for new line
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;