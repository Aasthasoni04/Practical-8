import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../api/productAPI';
import { useCart } from '../context/CartContext';
import styles from './ProductList.module.css';

export default function ProductList() {
  const [products, setProducts]       = useState([]);
  const [categories, setCategories]   = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState('');
  const [addedIds, setAddedIds]       = useState(new Set());
  const { addItem }                   = useCart();

  // Fetch categories
  useEffect(() => {
    productAPI.getCategories()
      .then(data => setCategories(['all', ...data]))
      .catch(() => {});
  }, []);

  // Fetch products based on category
  useEffect(() => {
    setLoading(true);
    setError('');
    const call =
      activeCategory === 'all'
        ? productAPI.getAll()
        : productAPI.getByCategory(activeCategory);

    call
      .then(data => setProducts(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [activeCategory]);

  const handleAddToCart = (e, product) => {
    e.preventDefault(); // prevent navigation to detail
    addItem(product);
    setAddedIds(prev => new Set(prev).add(product.id));
    setTimeout(() => {
      setAddedIds(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 1500);
  };

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Header */}
        <div className={styles.header}>
          <h1 className={styles.title}>Our Collection</h1>
          <p className={styles.subtitle}>Curated pieces for the discerning eye</p>
        </div>

        {/* Category Filter */}
        <div className={styles.filters}>
          {categories.map(cat => (
            <button
              key={cat}
              className={`${styles.filterBtn} ${activeCategory === cat ? styles.active : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* States */}
        {loading && (
          <div className={styles.center}>
            <div className={styles.spinner} />
            <p className={styles.loadingText}>Loading collection…</p>
          </div>
        )}

        {error && (
          <div className={styles.error}>
            <span>⚠</span> {error}
          </div>
        )}

        {/* Product Grid */}
        {!loading && !error && (
          <div className={styles.grid}>
            {products.map((product, i) => (
              <Link
                to={`/product/${product.id}`}
                key={product.id}
                className={styles.card}
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className={styles.imgWrap}>
                  <img src={product.image} alt={product.title} className={styles.img} loading="lazy" />
                  <div className={styles.imgOverlay} />
                  <div className={styles.ratingBadge}>
                    ★ {product.rating?.rate?.toFixed(1)}
                  </div>
                </div>
                <div className={styles.info}>
                  <span className={styles.category}>{product.category}</span>
                  <h3 className={styles.name}>{product.title}</h3>
                  <div className={styles.footer}>
                    <span className={styles.price}>${product.price.toFixed(2)}</span>
                    <button
                      className={`${styles.addBtn} ${addedIds.has(product.id) ? styles.added : ''}`}
                      onClick={(e) => handleAddToCart(e, product)}
                    >
                      {addedIds.has(product.id) ? '✓' : '+'}
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
