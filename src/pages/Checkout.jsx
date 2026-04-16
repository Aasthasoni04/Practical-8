import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderAPI } from '../api/productAPI';
import styles from './Checkout.module.css';

const INITIAL_FORM = {
  firstName: '', lastName: '',
  email: '', phone: '',
  address: '', city: '', state: '', zip: '', country: '',
  cardName: '', cardNumber: '', expiry: '', cvv: '',
};

export default function Checkout() {
  const navigate           = useNavigate();
  const { items, totalPrice, clearCart } = useCart();
  const [form, setForm]     = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  if (items.length === 0 && !success) {
    return (
      <div className={styles.center}>
        <p className={styles.emptyText}>Your cart is empty.</p>
        <button className={styles.backBtn} onClick={() => navigate('/')}>Browse Products</button>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    let v = value;
    if (name === 'cardNumber') v = value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
    if (name === 'expiry')     v = value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(\d)/, '$1/$2');
    if (name === 'cvv')        v = value.replace(/\D/g, '').slice(0, 3);
    setForm(prev => ({ ...prev, [name]: v }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.firstName.trim()) errs.firstName = 'Required';
    if (!form.lastName.trim())  errs.lastName  = 'Required';
    if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Valid email required';
    if (!form.address.trim())   errs.address   = 'Required';
    if (!form.city.trim())      errs.city      = 'Required';
    if (!form.zip.trim())       errs.zip       = 'Required';
    if (!form.cardName.trim())  errs.cardName  = 'Required';
    if (form.cardNumber.replace(/\s/g,'').length !== 16) errs.cardNumber = '16-digit card number required';
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) errs.expiry = 'MM/YY format';
    if (form.cvv.length !== 3)  errs.cvv = '3 digits';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }

    setLoading(true);
    try {
      const order = await orderAPI.place({ form, items, total: totalPrice });
      setSuccess(order);
      clearCart();
    } catch (err) {
      setErrors({ submit: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className={styles.successPage}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <h2 className={styles.successTitle}>Order Confirmed!</h2>
          <p className={styles.successText}>
            Thank you, <strong>{form.firstName}</strong>! Your order{' '}
            <strong>{success.id}</strong> has been placed.
          </p>
          <p className={styles.successSub}>A confirmation will be sent to {form.email}</p>
          <button className={styles.continueBtn} onClick={() => navigate('/')}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const Field = ({ name, label, type = 'text', span, placeholder }) => (
    <div className={`${styles.field} ${span ? styles[`span${span}`] : ''}`}>
      <label className={styles.label}>{label}</label>
      <input
        type={type}
        name={name}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder || label}
        className={`${styles.input} ${errors[name] ? styles.inputError : ''}`}
        autoComplete={name}
      />
      {errors[name] && <span className={styles.fieldError}>{errors[name]}</span>}
    </div>
  );

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 className={styles.pageTitle}>Checkout</h1>

        <div className={styles.layout}>
          {/* Form */}
          <form className={styles.form} onSubmit={handleSubmit} noValidate>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>1</span> Contact Info
              </h3>
              <div className={styles.grid}>
                <Field name="firstName" label="First Name" />
                <Field name="lastName"  label="Last Name" />
                <Field name="email"  label="Email" type="email" span="2" />
                <Field name="phone"  label="Phone (optional)" span="2" />
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>2</span> Shipping Address
              </h3>
              <div className={styles.grid}>
                <Field name="address" label="Street Address" span="2" />
                <Field name="city"    label="City" />
                <Field name="state"   label="State / Province" />
                <Field name="zip"     label="Postal Code" />
                <Field name="country" label="Country" />
              </div>
            </section>

            <section className={styles.section}>
              <h3 className={styles.sectionTitle}>
                <span className={styles.sectionNum}>3</span> Payment
              </h3>
              <div className={styles.cardIcons}>
                {['VISA', 'MC', 'AMEX'].map(c => (
                  <span key={c} className={styles.cardIcon}>{c}</span>
                ))}
              </div>
              <div className={styles.grid}>
                <Field name="cardName"   label="Name on Card"   span="2" />
                <Field name="cardNumber" label="Card Number"     span="2" placeholder="1234 5678 9012 3456" />
                <Field name="expiry"     label="Expiry"          placeholder="MM/YY" />
                <Field name="cvv"        label="CVV"             placeholder="•••" />
              </div>
            </section>

            {errors.submit && (
              <p className={styles.submitError}>⚠ {errors.submit}</p>
            )}

            <button
              type="submit"
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? (
                <span className={styles.btnSpinner} />
              ) : (
                `Place Order · $${totalPrice.toFixed(2)}`
              )}
            </button>
          </form>

          {/* Order Summary */}
          <aside className={styles.summary}>
            <h3 className={styles.summaryTitle}>Order Summary</h3>
            <ul className={styles.summaryList}>
              {items.map(item => (
                <li key={item.id} className={styles.summaryItem}>
                  <img src={item.image} alt={item.title} className={styles.summaryImg} />
                  <div className={styles.summaryInfo}>
                    <p className={styles.summaryName}>{item.title}</p>
                    <p className={styles.summaryMeta}>Qty: {item.quantity}</p>
                  </div>
                  <span className={styles.summaryPrice}>${(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className={styles.summaryTotals}>
              <div className={styles.totalRow}>
                <span>Subtotal</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Shipping</span>
                <span className={styles.free}>Free</span>
              </div>
              <div className={`${styles.totalRow} ${styles.grand}`}>
                <span>Total</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
