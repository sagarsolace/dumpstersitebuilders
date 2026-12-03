import { useState, useEffect } from "react";
import "./App.css";

const LAUNCH_DATE = new Date("2026-12-06T00:00:00");

function getTimeLeft() {
  const diff = Math.max(0, LAUNCH_DATE - new Date());
  return {
    Days: Math.floor(diff / 86400000),
    Hours: Math.floor((diff / 3600000) % 24),
    Minutes: Math.floor((diff / 60000) % 60),
    Seconds: Math.floor((diff / 1000) % 60),
  };
}

export default function App() {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft());
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) setSubmitted(true); // static demo: connect to your backend/email service here
  };

  return (
    <main className="page">
      <h1 className="logo">DumpsterSiteBuilder.com</h1>
      <h2>Something great is coming soon</h2>
      <p className="tagline">
        We're working hard to launch our new website. Stay tuned!
      </p>

      <div className="countdown">
        {Object.entries(timeLeft).map(([label, value]) => (
          <div className="box" key={label}>
            <span className="num">{String(value).padStart(2, "0")}</span>
            <span className="label">{label}</span>
          </div>
        ))}
      </div>

      {submitted ? (
        <p className="thanks">Thanks! We'll notify you at launch. 🎉</p>
      ) : (
        <form onSubmit={handleSubmit} className="form">
          <input
            type="email"
            placeholder="hello@dumpstersitesbuilder.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit">Notify Me</button>
        </form>
      )}

      <footer>© {new Date().getFullYear()} YourBrand. All rights reserved.</footer>
    </main>
  );
}