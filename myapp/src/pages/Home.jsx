import React, { useState, useEffect } from "react";
import { useCart } from '../contexts/CartContext';
import { useNavigate } from 'react-router-dom';
import '../styles/Home.css';

export default function Home() {
  const { addToCart, user } = useCart();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const categories = [
    { id: 1, title: "Electronics", subtitle: "Gadgets & devices", img: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80" },
    { id: 2, title: "Apparel", subtitle: "Clothes & wear", img: "https://images.unsplash.com/photo-1521335629791-ce4aec67ddc9?w=800&q=80" },
    { id: 3, title: "Home", subtitle: "Decor & kitchen", img: "https://images.unsplash.com/photo-1505691723518-36a0f4f6b7a6?w=800&q=80" },
    { id: 4, title: "Toys", subtitle: "Kids & fun", img: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80" }
  ];

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      const data = await response.json();
      if (response.ok) {
        setProducts(data.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (product) => {
    const success = await addToCart(product);
    if (!success && !user) {
      navigate('/login');
    }
  };

  const handleBuyNow = async (product) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const success = await addToCart(product);
    if (success) {
      navigate('/checkout');
    }
  };

  const blogs = [
    { id: 1, title: "How to pick the perfect headphones", excerpt: "Quick tips to choose great sound and comfort.", date: "Jan 5, 2026" },
    { id: 2, title: "Home decor trends 2026", excerpt: "Small changes that create big mood shifts.", date: "Dec 20, 2025" },
    { id: 3, title: "Work from home essentials", excerpt: "Make your setup comfortable and productive.", date: "Nov 12, 2025" }
  ];

  const testimonials = [
    { id: 1, name: "Aisha K.", role: "Designer", text: "Amazing products and fast delivery. My go-to store!" },
    { id: 2, name: "Rohit S.", role: "Developer", text: "Great quality — the aurora headphones are unreal for the price." },
    { id: 3, name: "Meera P.", role: "Blogger", text: "Love the curated collection and clean website experience." }
  ];

  return (
    <main className="home-page">
      {/* HERO */}
      <section className="hero">
        <div className="hero-text">
          <h1>Welcome to MyApp</h1>
          <p>This is a simple React application with routing. Explore categories, featured products, latest blog posts and what customers say.</p>
          <div className="hero-buttons">
            <a href="#products" className="btn-primary">Shop Now</a>
            <a href="#categories" className="btn-secondary">Browse Categories</a>
          </div>
        </div>
        <div className="hero-img">
          <img alt="hero" src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8b2ZmaWNlfGVufDB8fDB8fHww" />
        </div>
      </section>

      {/* CATEGORIES */}
      <section id="categories" className="categories">
        <h2>Categories</h2>
        <div className="category-grid">
          {categories.map(c => (
            <div key={c.id} className="category-card">
              <img src={c.img} alt={c.title} />
              <h3>{c.title}</h3>
              <p>{c.subtitle}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="products">
        <h2>Featured Products</h2>
        {loading ? (
          <p className="loading">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="no-products">No products available yet. Check back soon!</p>
        ) : (
          <div className="product-grid">
            {products.map(p => (
              <div key={p.id} className="product-card">
                {p.img && <img src={p.img} alt={p.name} />}
                <h3>{p.name}</h3>
                <p className="price">{p.price}</p>
                {p.description && <p className="description">{p.description}</p>}

                {/* REPLACED: two buttons instead of single "Add" */}
                <div className="product-buttons">
                  <button className="btn-cart" onClick={() => handleAddToCart(p)} disabled={p.stock === 0}>
                    {p.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button className="btn-buy" onClick={() => handleBuyNow(p)} disabled={p.stock === 0}>
                    Buy Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* BLOG */}
      <section id="blog" className="blog">
        <h2>From our blog</h2>
        <div className="blog-grid">
          {blogs.map(b => (
            <div key={b.id} className="blog-card">
              <h3>{b.title}</h3>
              <p>{b.excerpt}</p>
              <span className="date">{b.date}</span>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section id="testimonials" className="testimonials">
        <h2>What customers say</h2>
        <div className="testimonial-grid">
          {testimonials.map(t => (
            <blockquote key={t.id} className="testimonial-card">
              <p>"{t.text}"</p>
              <footer>{t.name}, {t.role}</footer>
            </blockquote>
          ))}
        </div>
      </section>
    </main>
  );
  
}
