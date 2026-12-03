import { useState } from "react";

export default function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    setStatus("");

    try {
      const response = await fetch("https://formsubmit.co/ajax/your-email@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: name,
          email: email,
          comment: comment,
          _subject: "New ANNA Coin Contact Message",
        }),
      });

      if (response.ok) {
        setStatus("Message sent! We will check it soon.");
        setName("");
        setEmail("");
        setComment("");
      } else {
        setStatus("Could not send. Please try again.");
      }
    } catch {
      setStatus("Error sending message. Check your internet.");
    }

    setSending(false);
  }

  return (
    <section id="contact" className="contact-box-wrap">
      <div className="contact-box">
        <h2>Contact Us</h2>

        <form onSubmit={handleSubmit} className="contact-form">
          <input
            type="text"
            placeholder="Your Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <input
            type="email"
            placeholder="Your Gmail (example@gmail.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <textarea
            rows="4"
            placeholder="Write your comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />

          <button type="submit" disabled={sending}>
            {sending ? "Sending..." : "Submit"}
          </button>

          {status && <p className="contact-msg">{status}</p>}
        </form>
      </div>
    </section>
  );
}