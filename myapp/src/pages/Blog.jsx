import React from "react";
import '../styles/Blog.css';


export default function Blog() {
  const blogs = [
    { id: 1, title: "Top 10 JavaScript Tips", excerpt: "Boost your JS skills with these tips.", date: "Jan 5, 2026" },
    { id: 2, title: "React Hooks Explained", excerpt: "Learn how to use React hooks effectively.", date: "Jan 12, 2026" },
    { id: 3, title: "CSS Grid vs Flexbox", excerpt: "Understand when to use Grid or Flexbox.", date: "Feb 1, 2026" },
    { id: 4, title: "Building a Portfolio Site", excerpt: "Step-by-step guide to creating a portfolio.", date: "Feb 10, 2026" },
    { id: 5, title: "Understanding Async/Await", excerpt: "Make your async JS code cleaner.", date: "Feb 15, 2026" },
    { id: 6, title: "State Management in React", excerpt: "Explore different ways to manage state.", date: "Mar 1, 2026" },
    { id: 7, title: "Responsive Design Best Practices", excerpt: "Tips to make your website mobile-friendly.", date: "Mar 5, 2026" },
    { id: 8, title: "Deploying React Apps", excerpt: "Learn how to deploy your app online.", date: "Mar 10, 2026" },
  ];

  return (
    <main className="blog-page">
      <h1>Our Blog</h1>
      <p className="blog-intro">Stay updated with our latest tutorials, tips, and guides.</p>

      <div className="blog-grid">
        {blogs.map(blog => (
          <article key={blog.id} className="blog-card">
            <h2>{blog.title}</h2>
            <p>{blog.excerpt}</p>
            <span className="blog-date">{blog.date}</span>
          </article>
        ))}
      </div>
    </main>
  );
}
