import React, { useState } from "react";
import '../styles/Contact.css';

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    alert("Message sent successfully!");
    setForm({ name: "", email: "", message: "" });
  }

  return (
    <section className="contact-section">
      <div className="contact-container">
        <h1>Contact Us</h1>
        <p>We would love to hear from you. Send us a message!</p>
        <form onSubmit={handleSubmit} className="contact-form">
          <label>
            Name
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Your Name"
              required
            />
          </label>

          <label>
            Email
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Your Email"
              required
            />
          </label>

          <label>
            Message
            <textarea
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="Your Message"
              required
            />
          </label>

          <button type="submit">Send Message</button>
        </form>
      </div>
    </section>
  );
}
