import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/Icon";

const collections = [
  {
    name: "Pottery & ceramics",
    category: "Pottery",
    image: "/images/craft-pottery.jpg",
    note: "A touch of earth, a world of character.",
  },
  {
    name: "Woven with care",
    category: "Textiles",
    image: "/images/craft-textiles.jpg",
    note: "Texture for the everyday.",
  },
  {
    name: "The natural home",
    category: "Home Decor",
    image: "/images/craft-home.jpg",
    note: "Little things that make a space yours.",
  },
];

export default function Home() {
  return (
    <main className="home-page">
      <section
        className="home-hero site-container"
        aria-labelledby="home-title"
      >
        <div className="hero-copy">
          <p className="eyebrow">
            <span /> Objects with meaning
          </p>
          <h1 id="home-title">
            Less ordinary.
            <br />
            More <em>handmade.</em>
          </h1>
          <p className="hero-description">
            Discover thoughtful pieces for your home and your everyday, crafted
            by independent artisans. Each one a little different. Each one with
            a story.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="button button-primary">
              Explore the collection <Icon name="arrow" />
            </Link>
            <Link to="/features/artisans" className="text-link">
              Meet the makers
            </Link>
          </div>
          <div className="hero-footnote">
            <Icon name="hand" size={24} />
            <p>
              Real hands. Real craft.
              <br />
              <span>Something worth holding on to.</span>
            </p>
          </div>
        </div>
        <div className="hero-visual">
          <img
            src="/images/craft-hero.webp"
            alt="Handmade terracotta pottery and natural linen in a sunlit artisan studio"
            width="1024"
            height="1280"
            fetchPriority="high"
          />
          <div className="hero-photo-label">
            <span>The beauty is in the details.</span>
            <span>01 / The handmade edit</span>
          </div>
          <div className="hero-note">
            <Icon name="leaf" size={17} /> Made slowly. Loved for longer.
          </div>
        </div>
      </section>
      <div className="craft-values">
        <div className="site-container">
          <span>
            <Icon name="hand" /> Crafted by independent makers
          </span>
          <span>
            <Icon name="leaf" /> Materials with character
          </span>
          <span>
            <Icon name="heart" /> Thoughtfully chosen, always
          </span>
        </div>
      </div>
      <section
        className="home-collections site-container"
        aria-labelledby="collections-title"
      >
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your kind of beautiful</p>
            <h2 id="collections-title">A world of craft to explore.</h2>
          </div>
          <Link to="/categories" className="text-link">
            Browse all crafts <Icon name="arrow" size={18} />
          </Link>
        </div>
        <div className="collection-grid">
          {collections.map((collection, index) => (
            <Link
              key={collection.category}
              to={`/products?category=${encodeURIComponent(collection.category)}`}
              className="collection-card"
            >
              <div className="collection-image">
                <img
                  src={collection.image}
                  alt={collection.name}
                  width="600"
                  height="700"
                  loading="lazy"
                />
                <span className="collection-number">0{index + 1}</span>
                <span className="collection-arrow">
                  <Icon name="arrow" />
                </span>
              </div>
              <h3>{collection.name}</h3>
              <p>{collection.note}</p>
            </Link>
          ))}
        </div>
      </section>
      <section
        className="maker-story site-container"
        aria-labelledby="story-title"
      >
        <div className="story-visual">
          <img
            src="/images/craft-pottery.jpg"
            alt="The textures and individual character of handmade ceramic vessels"
            loading="lazy"
            width="700"
            height="800"
          />
          <span>Perfectly imperfect. Always personal.</span>
        </div>
        <div className="story-copy">
          <p className="eyebrow">Behind every piece, a person</p>
          <h2 id="story-title">
            Good things
            <br />
            take <em>human hands.</em>
          </h2>
          <p>
            The slight curve of a hand-thrown bowl. The rhythm of a woven
            thread. The details that a machine would miss.
          </p>
          <p>
            TrueHand brings you closer to the people, traditions, and thoughtful
            work behind the things you bring home.
          </p>
          <Link to="/features/artisans" className="button button-secondary">
            Discover our artisans <Icon name="arrow" />
          </Link>
        </div>
      </section>
      <section className="home-invitation">
        <div className="site-container">
          <p className="eyebrow">Make room for meaningful</p>
          <h2>
            Your next favourite
            <br />
            has a story to tell.
          </h2>
          <Link to="/products" className="button button-primary">
            Find your piece <Icon name="arrow" />
          </Link>
        </div>
      </section>
    </main>
  );
}
