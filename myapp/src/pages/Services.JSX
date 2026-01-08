import React from "react";
import '../styles/Services.css';

export default function Services() {
  const services = [
    { id: 1, title: "Web Development", description: "Custom websites and web applications built with modern technologies.", icon: "🌐" },
    { id: 2, title: "Mobile App Development", description: "Native and cross-platform mobile apps for iOS and Android.", icon: "📱" },
    { id: 3, title: "UI/UX Design", description: "User-centered design solutions that enhance user experience.", icon: "🎨" },
    { id: 4, title: "Consulting", description: "Expert advice on technology strategy and implementation.", icon: "💡" },
    { id: 5, title: "Maintenance & Support", description: "Ongoing support and maintenance for your digital products.", icon: "🔧" },
    { id: 6, title: "E-commerce Solutions", description: "Complete online stores with payment integration.", icon: "🛒" }
  ];

  return (
    <main className="services-page">
      <h1>Our Services</h1>
      <p className="services-intro">We offer a wide range of digital services to help your business grow.</p>

      <div className="services-grid">
        {services.map(service => (
          <div key={service.id} className="service-card">
            <div className="service-icon">{service.icon}</div>
            <h2>{service.title}</h2>
            <p>{service.description}</p>
          </div>
        ))}
      </div>
    </main>
  );
}