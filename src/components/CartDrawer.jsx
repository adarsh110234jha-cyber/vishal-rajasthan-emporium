import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, Tag, Truck, CheckCircle2, CreditCard, Smartphone, Landmark, Banknote } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { FREE_SHIPPING_THRESHOLD, formatINR } from '../data/catalog';
import KidsGarmentArt from './KidsGarmentArt';

export const CartDrawer = () => {
  const {
    cart, cartOpen, setCartOpen, updateCartQty, removeFromCart,
    subtotal, shippingFee, discount, grandTotal,
    appliedPromo, applyPromoCode, setAppliedPromo,
    products, addToCart, setCheckoutOpen,
  } = useStore();

  const [promoInput, setPromoInput] = useState('');

  if (!cartOpen) return null;

  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const upsellItems = products
    .filter((p) => !cart.some((c) => c.productId === p.id) && (p.category === 'Accessories' || p.price < 3500))
    .slice(0, 2);

  return (
    <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} aria-label="Shopping Bag">
        <div className="drawer-header">
          <div>
            <h3 style={{ fontSize: '1.3rem' }}>Your Bag ({cart.reduce((s, i) => s + i.qty, 0)})</h3>
            <p style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>Complimentary muslin wrap included</p>
          </div>
          <button type="button" className="btn-icon" onClick={() => setCartOpen(false)} aria-label="Close bag">
            <X size={20} />
          </button>
        </div>

        {/* Free shipping live progress bar */}
        <div style={{ padding: '14px 22px', background: 'var(--bg-cream)', borderBottom: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', fontWeight: 600, color: 'var(--primary-dark)' }}>
            <Truck size={15} />
            {remaining === 0 && subtotal > 0
              ? 'You unlocked Free Pan-India Shipping!'
              : `Add ${formatINR(remaining)} more for Free Shipping`}
          </div>
          <div className="shipping-progress-track">
            <div className="shipping-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--ink-muted)' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--primary-dark)', marginBottom: 8 }}>
                Your garment bag is empty
              </p>
              <p style={{ fontSize: '0.86rem' }}>Explore handloom kurtas, Banarasi sarees, or bespoke Bandhgalas.</p>
              <button type="button" className="btn btn-primary btn-sm" style={{ marginTop: 18 }} onClick={() => setCartOpen(false)}>
                Continue Exploring
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.lineId} className="cart-item">
                {item.kidsArt ? (
                  <div className="cart-item-img" style={{ overflow: 'hidden' }}>
                    <KidsGarmentArt art={item.kidsArt} />
                  </div>
                ) : (
                  <img src={item.image} alt={item.name} className="cart-item-img" loading="lazy" />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '0.96rem', lineHeight: 1.25 }}>
                      {item.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.lineId)}
                      aria-label={`Remove ${item.name}`}
                      style={{ color: 'var(--ink-muted)' }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginTop: 3 }}>
                    {item.color?.name} • Size {item.size}
                    {item.variantSku && (
                      <span style={{ display: 'block', fontFamily: 'monospace', fontSize: '0.68rem', opacity: 0.85 }}>
                        SKU: {item.variantSku}
                      </span>
                    )}
                  </div>
                  {item.custom && (
                    <div style={{ marginTop: 6, padding: '5px 9px', borderRadius: 10, background: 'var(--sand-divider)', fontSize: '0.71rem', color: 'var(--primary-dark)', fontWeight: 600 }}>
                      Bespoke: {item.custom.fit} • Sleeve {item.custom.sleeve} • Hem {item.custom.hem}
                      {item.custom.monogramEnabled && item.custom.monogramText ? ` • Monogram "${item.custom.monogramText}"` : ''}
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
                    <div className="qty-control">
                      <button type="button" onClick={() => updateCartQty(item.lineId, -1)} aria-label="Decrease quantity">
                        <Minus size={12} />
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.lineId, 1)}
                        aria-label="Increase quantity"
                        disabled={item.maxStock !== undefined && item.qty >= item.maxStock}
                        style={item.maxStock !== undefined && item.qty >= item.maxStock ? { opacity: 0.35, cursor: 'not-allowed' } : undefined}
                      >
                        <Plus size={12} />
                      </button>
                    </div>
                    <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{formatINR(item.price * item.qty)}</span>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Upsell Suggestions */}
          {upsellItems.length > 0 && (
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--primary-accent)', marginBottom: 10 }}>
                Complete Your Ensemble
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upsellItems.map((u) => (
                  <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 10, borderRadius: 16, background: 'var(--bg-cream)', border: '1px solid var(--border-subtle)' }}>
                    {u.kidsArt ? (
                      <div style={{ width: 46, height: 58, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                        <KidsGarmentArt art={u.kidsArt} />
                      </div>
                    ) : (
                      <img src={u.images[0]} alt={u.name} style={{ width: 46, height: 58, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {u.name}
                      </div>
                      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--primary-dark)' }}>{formatINR(u.price)}</div>
                    </div>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => addToCart(u)}>
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            {/* Promo Code */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (promoInput.trim()) applyPromoCode(promoInput);
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <div style={{ position: 'relative', flex: 1 }}>
                <Tag size={14} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-muted)' }} />
                <input
                  className="input-pill"
                  style={{ paddingLeft: 36, minHeight: 40, fontSize: '0.82rem' }}
                  placeholder="Promo code (e.g. VISHAL10)"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-outline btn-sm" style={{ minHeight: 40 }}>
                Apply
              </button>
            </form>

            {appliedPromo && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem', color: 'var(--success-sage)', fontWeight: 600 }}>
                <span>Applied: {appliedPromo}</span>
                <button type="button" onClick={() => setAppliedPromo('')} style={{ textDecoration: 'underline' }}>Remove</button>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, fontSize: '0.86rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-secondary)' }}>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success-sage)', fontWeight: 600 }}>
                  <span>Promo Savings</span>
                  <span>−{formatINR(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--ink-secondary)' }}>Shipping</span>
                <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.06rem', fontWeight: 700, color: 'var(--primary-dark)', paddingTop: 6, borderTop: '1px solid var(--border-subtle)' }}>
                <span>Total (incl. GST)</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              onClick={() => {
                setCartOpen(false);
                setCheckoutOpen(true);
              }}
            >
              Guest Checkout • {formatINR(grandTotal)}
            </button>
            <div style={{ textAlign: 'center', fontSize: '0.72rem', color: 'var(--ink-muted)' }}>
              UPI • Credit/Debit Card • Net Banking • Cash on Delivery
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

export const CheckoutModal = () => {
  const { checkoutOpen, setCheckoutOpen, cart, grandTotal, placeOrder } = useStore();
  const [customer, setCustomer] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Jaipur, RJ');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [confirmed, setConfirmed] = useState(null);

  if (!checkoutOpen) return null;

  const paymentOptions = [
    { id: 'UPI', label: 'UPI (GPay / PhonePe)', icon: Smartphone },
    { id: 'Card', label: 'Credit / Debit Card', icon: CreditCard },
    { id: 'Net Banking', label: 'Net Banking', icon: Landmark },
    { id: 'COD', label: 'Cash on Delivery', icon: Banknote },
  ];

  const handleClose = () => {
    setConfirmed(null);
    setCheckoutOpen(false);
  };

  return (
    <div className="modal-backdrop" onClick={handleClose}>
      <div className="modal-sheet modal-sheet-sm" style={{ padding: 28 }} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-float" style={{ position: 'absolute', right: 16, top: 16, float: 'none', margin: 0 }} onClick={handleClose}>
          <X size={18} />
        </button>

        {confirmed ? (
          <div style={{ textAlign: 'center', padding: '26px 8px' }}>
            <CheckCircle2 size={56} color="var(--success-sage)" style={{ margin: '0 auto 14px' }} />
            <h3 style={{ fontSize: '1.7rem', marginBottom: 8 }}>Order Confirmed!</h3>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.92rem', marginBottom: 14 }}>
              Thank you, <strong>{confirmed.customer}</strong>. Your order <strong>{confirmed.id}</strong> ({confirmed.payment}) is now recorded in our Jaipur atelier queue.
            </p>
            <div style={{ background: 'var(--bg-cream)', padding: 16, borderRadius: 18, fontSize: '0.86rem', textAlign: 'left', marginBottom: 20 }}>
              <div><strong>Amount:</strong> {formatINR(confirmed.amount)}</div>
              <div><strong>Status:</strong> {confirmed.status}</div>
              <div><strong>Dispatch to:</strong> {confirmed.city}</div>
            </div>
            <button type="button" className="btn btn-primary" onClick={handleClose}>Return to Boutique</button>
          </div>
        ) : (
          <>
            <span className="eyebrow">Express Guest Checkout</span>
            <h3 style={{ fontSize: '1.55rem', margin: '8px 0 18px' }}>Complete Your Order</h3>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customer.trim()) return;
                const order = placeOrder({ customer, email, phone, city, address, paymentMethod });
                if (order) setConfirmed(order);
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 13 }}
            >
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="field-label">Full Name *</label>
                  <input required className="input-pill" placeholder="Aarav Sharma" value={customer} onChange={(e) => setCustomer(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">Mobile Number *</label>
                  <input required className="input-pill" placeholder="+91 98290 XXXXX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="field-label">Email</label>
                  <input className="input-pill" type="email" placeholder="name@example.in" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div>
                  <label className="field-label">City & State *</label>
                  <input required className="input-pill" value={city} onChange={(e) => setCity(e.target.value)} />
                </div>
              </div>
              <div>
                <label className="field-label">Delivery Address *</label>
                <input required className="input-pill" placeholder="House no., street, landmark, PIN code" value={address} onChange={(e) => setAddress(e.target.value)} />
              </div>

              <div>
                <label className="field-label" style={{ marginTop: 4 }}>Payment Method</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {paymentOptions.map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      className={`option-pill ${paymentMethod === id ? 'active' : ''}`}
                      style={{ justifyContent: 'flex-start', padding: '0 14px', fontSize: '0.8rem', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 8 }}
                      onClick={() => setPaymentMethod(id)}
                    >
                      <Icon size={15} /> {label}
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ marginTop: 8 }}>
                Place Demo Order • {formatINR(grandTotal)} ({cart.reduce((s, i) => s + i.qty, 0)} items)
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
