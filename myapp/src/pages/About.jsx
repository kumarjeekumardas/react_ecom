import React from "react";

import '../styles/About.css';

export default function About() {
  return (
    <main className="about-page">
      {/* HERO SECTION */}
      <section className="about-hero">
        <h1>About MyApp</h1>
        <p>
          MyApp is a modern web application built with React and React Router, designed to showcase clean coding practices,
          seamless navigation, and responsive design. Our aim is to make learning and exploring web applications simple and enjoyable.
        </p>
      </section>

      {/* MISSION SECTION */}
      <section className="about-mission">
        <h2>Our Mission</h2>
        <p>
          We strive to deliver high-quality web applications that are user-friendly, efficient, and accessible. Our goal is to help users
          navigate easily while providing a smooth digital experience.
        </p>
      </section>

      {/* VISION SECTION */}
      <section className="about-vision">
        <h2>Our Vision</h2>
        <p>
          To be a benchmark in modern web development by creating applications that balance functionality with elegant design, empowering
          users to interact with technology effortlessly.
        </p>
      </section>

      {/* VALUES SECTION */}
      <section className="about-values">
        <h2>Our Core Values</h2>
        <ul>
          <li><strong>Innovation:</strong> Continuously evolving to implement the latest technologies.</li>
          <li><strong>Quality:</strong> Striving for excellence in every feature we develop.</li>
          <li><strong>Transparency:</strong> Keeping communication open and honest with our users.</li>
          <li><strong>User-Centric:</strong> Building solutions that prioritize user needs.</li>
        </ul>
      </section>

      {/* TEAM SECTION */}
      <section className="about-team">
        <h2>Meet Our Team</h2>
        <div className="team-members">
          <div className="team-member">
            <h3>Aisha K.</h3>
            <p>Frontend Developer</p>
          </div>
          <div className="team-member">
            <h3>Rohit S.</h3>
            <p>Backend Developer</p>
          </div>
          <div className="team-member">
            <h3>Meera P.</h3>
            <p>UI/UX Designer</p>
          </div>
        </div>
      </section>
    </main>
  );
}
