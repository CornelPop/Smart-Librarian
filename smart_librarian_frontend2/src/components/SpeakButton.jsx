import React, { useEffect, useRef, useState } from "react";

export default function SpeakButton({
                                        text,
                                        lang = "en-US",
                                        rate = 1,
                                        pitch = 1,
                                        className = "",
                                    }) {
    const [speaking, setSpeaking] = useState(false);
    const utterRef = useRef(null);

    const start = () => {
        if (!("speechSynthesis" in window)) {
            alert("Sorry, your browser doesn't support speech synthesis.");
            return;
        }
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = lang;
        utter.rate = rate;
        utter.pitch = pitch;
        utter.onend = () => setSpeaking(false);
        utter.onerror = () => setSpeaking(false);
        utterRef.current = utter;
        setSpeaking(true);
        window.speechSynthesis.speak(utter);
    };

    const stop = () => {
        if (!("speechSynthesis" in window)) return;
        setSpeaking(false);
        window.speechSynthesis.cancel();
    };

    const toggle = () => (speaking ? stop() : start());

    useEffect(() => {
        return () => {
            if ("speechSynthesis" in window) window.speechSynthesis.cancel();
        };
    }, []);

    return (
        <button
            onClick={toggle}
            aria-pressed={speaking}
            className={className}
            title={speaking ? "Stop" : "Listen"}
        >
            {speaking ? "⏹️ Stop" : "🔊 Listen"}
        </button>
    );
}
