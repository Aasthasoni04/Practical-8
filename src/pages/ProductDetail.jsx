import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productAPI } from '../api/productAPI';
import { useCart } from '../context/CartContext';
import styles from './ProductDetail.module.css';

export default function ProductDetail() {
  const { id }            = useParams();
  const navigate          = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [added, setAdded]   = useState(false);
  const { addItem, toggleCart } = useCart();

  useEffect(() => {
    setLoading(true);
    setError('');
    productAPI.getById(id)
      .then(data => setProduct(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    addItem(product);
    navigate('/checkout');
  };

  if (loading) return (
    <div className={styles.center}>
      <div className={styles.spinner} />
      <p>Loading product…</p>
    </div>
  );

  if (error) return (
    <div className={styles.center}>
      <p className={styles.error}>⚠ {error}</p>
      <button className={styles.backBtn} onClick={() => navigate(-1)}>← Go Back</button>
    </div>
  );

  if (!product) return null;

  const stars = Array.from({ length: 5 }, (_, i) => i < Math.round(product.rating?.rate) ? '★' : '☆');

  return (
    <div className={styles.page}>
      <div className="container">
        {/* Breadcrumb */}
        <button className={styles.backBtn} onClick={() => navigate(-1)}>
          ← Back to collection
        </button>

        <div className={styles.layout}>
          {/* Image */}
          <div className={styles.imgSection}>
            <div className={styles.imgWrap}>
              <img src={product.image} alt={product.title} className={styles.img} />
            </div>
          </div>

          {/* Info */}
          <div className={styles.infoSection}>
            <span className={styles.category}>{product.category}</span>
            <h1 className={styles.title}>{product.title}</h1>

            {/* Rating */}
            <div className={styles.rating}>
              <div className={styles.stars}>{stars.join('')}</div>
              <span className={styles.ratingText}>
                {product.rating?.rate} ({product.rating?.count} reviews)
              </span>
            </div>

            <p className={styles.desc}>{product.description}</p>

            {/* Price */}
            <div className={styles.priceRow}>
              <span className={styles.price}>${product.price.toFixed(2)}</span>
              <span className={styles.savings}>Free shipping</span>
            </div>

            {/* Actions */}
            <div className={styles.actions}>
              <button
                className={`${styles.addBtn} ${added ? styles.added : ''}`}
                onClick={handleAddToCart}
              >
                {added ? '✓ Added to Cart' : 'Add to Cart'}
              </button>
              <button className={styles.buyBtn} onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>

            {/* Trust badges */}
            <div className={styles.badges}>
              {['🔒 Secure Checkout', '↩ 30-Day Returns', '✦ Premium Quality'].map(b => (
                <span key={b} className={styles.badge}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
