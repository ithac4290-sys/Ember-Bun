import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  LANG_OPTIONS,
  TRANSLATIONS,
  type Lang,
} from '../story/i18n';
import {
  MENU_ITEMS,
  formatPrice,
  type CartEntry,
  type MenuCategory,
  type MenuItem,
} from '../story/menuData';

export type ActiveOverlay =
  | null
  | { type: 'nav' }
  | { type: 'menu'; category: 'all' | MenuCategory }
  | { type: 'order' }
  | { type: 'search' }
  | { type: 'chat' };

interface OverlaysProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  overlay: ActiveOverlay;
  onClose: () => void;
  onOpen: (next: ActiveOverlay) => void;
  onJumpToSection: (s: number) => void;
  cart: CartEntry[];
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onClearCart: () => void;
  toast: string | null;
  onViewOrderFromToast: () => void;
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 5l14 14M19 5L5 19"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MiniArrow() {
  return (
    <svg viewBox="0 0 22 12" fill="none" aria-hidden="true">
      <path
        d="M0 6h20M15 1l5 5-5 5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Overlays({
  lang,
  onLangChange,
  overlay,
  onClose,
  onOpen,
  onJumpToSection,
  cart,
  onAdd,
  onUpdateQty,
  onClearCart,
  toast,
  onViewOrderFromToast,
}: OverlaysProps) {
  const t = TRANSLATIONS[lang];
  const d = t.drawers;

  const [searchQuery, setSearchQuery] = useState('');
  const [fulfillment, setFulfillment] = useState<'pickup' | 'delivery'>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderNote, setOrderNote] = useState('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    code: string;
    total: number;
    mode: 'pickup' | 'delivery';
  } | null>(null);

  const [selectedTopic, setSelectedTopic] = useState<string>(t.topics[0].id);
  const [chatMessage, setChatMessage] = useState('');
  const [chatEmail, setChatEmail] = useState('');
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatSent, setChatSent] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const totalCount = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.qty, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((acc, entry) => acc + entry.item.price * entry.qty, 0),
    [cart]
  );
  const deliveryFee = fulfillment === 'delivery' && subtotal > 0 ? 3.5 : 0;
  const grandTotal = subtotal + deliveryFee;

  useEffect(() => {
    if (overlay?.type === 'search') {
      const id = window.setTimeout(() => searchInputRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
    if (overlay?.type !== 'order') {
      setOrderError(null);
    }
  }, [overlay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && overlay) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [overlay, onClose]);

  const localize = (item: MenuItem) => t.items[item.id] ?? item;

  const filteredMenu = useMemo(() => {
    if (overlay?.type !== 'menu') return MENU_ITEMS;
    if (overlay.category === 'all') return MENU_ITEMS;
    return MENU_ITEMS.filter((item) => item.category === overlay.category);
  }, [overlay]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MENU_ITEMS.slice(0, 6);
    return MENU_ITEMS.filter((item) => {
      const loc = t.items[item.id] ?? item;
      return (
        loc.name.toLowerCase().includes(q) ||
        loc.tag.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        loc.description.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, t]);

  const activeTopic =
    t.topics.find((topic) => topic.id === selectedTopic) ?? t.topics[0];

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setOrderError(d.errEmpty);
      return;
    }
    if (!customerName.trim()) {
      setOrderError(d.errName);
      return;
    }
    if (customerPhone.trim().length < 6) {
      setOrderError(d.errPhone);
      return;
    }
    if (fulfillment === 'delivery' && customerAddress.trim().length < 5) {
      setOrderError(d.errAddress);
      return;
    }

    setOrderError(null);
    const code = `EB-${Math.floor(1000 + Math.random() * 9000)}`;
    setConfirmedOrder({ code, total: grandTotal, mode: fulfillment });
    onClearCart();
    setOrderNote('');
  };

  const handleChatSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) {
      setChatError(d.errMsg);
      return;
    }
    if (chatEmail.trim() && !chatEmail.includes('@')) {
      setChatError(d.errEmail);
      return;
    }
    setChatError(null);
    setChatSent(true);
    setChatMessage('');
  };

  const qtyOf = (id: string) => cart.find((c) => c.item.id === id)?.qty ?? 0;

  const categoryLabel = (cat: 'all' | MenuCategory) => {
    if (cat === 'all') return d.all;
    if (cat === 'burgers') return d.burgers;
    if (cat === 'sides') return d.sides;
    return d.drinks;
  };

  return (
    <>
      {toast && (
        <div className="eb-toast" role="status" aria-live="polite">
          <span>{toast}</span>
          <button
            type="button"
            className="eb-toast-link"
            onClick={onViewOrderFromToast}
          >
            {d.viewOrder}
          </button>
        </div>
      )}

      {overlay && (
        <div
          className={`eb-backdrop ${overlay.type === 'chat' ? 'eb-backdrop-soft' : ''}`}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {overlay?.type === 'nav' && (
        <aside className="eb-drawer eb-drawer-left" role="dialog" aria-modal="true" aria-label={t.nav.openMenu}>
          <div className="eb-drawer-head">
            <span className="eb-drawer-eyebrow">Ember &amp; Bun</span>
            <button type="button" className="eb-icon-btn" onClick={onClose} aria-label={d.close}>
              <CloseIcon />
            </button>
          </div>

          <div className="eb-drawer-body">
            <div className="eb-nav-group">
              <p className="eb-group-label">{d.language}</p>
              <div className="eb-lang-row" role="group" aria-label={d.language}>
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    className={`eb-tab ${lang === opt.code ? 'active' : ''}`}
                    aria-pressed={lang === opt.code}
                    onClick={() => onLangChange(opt.code)}
                  >
                    {opt.label} · {opt.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="eb-nav-group">
              <p className="eb-group-label">{d.chapters}</p>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => {
                  onClose();
                  onJumpToSection(0);
                }}
              >
                <span>{d.ch1}</span>
                <MiniArrow />
              </button>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => {
                  onClose();
                  onJumpToSection(0.4);
                }}
              >
                <span>{d.ch2}</span>
                <MiniArrow />
              </button>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => {
                  onClose();
                  onJumpToSection(0.92);
                }}
              >
                <span>{d.ch3}</span>
                <MiniArrow />
              </button>
            </div>

            <div className="eb-nav-group">
              <p className="eb-group-label">{d.browse}</p>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => onOpen({ type: 'menu', category: 'burgers' })}
              >
                <span>{d.burgers}</span>
                <MiniArrow />
              </button>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => onOpen({ type: 'menu', category: 'sides' })}
              >
                <span>{d.sides}</span>
                <MiniArrow />
              </button>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => onOpen({ type: 'menu', category: 'drinks' })}
              >
                <span>{d.drinks}</span>
                <MiniArrow />
              </button>
              <button
                type="button"
                className="eb-nav-item"
                onClick={() => onOpen({ type: 'search' })}
              >
                <span>{d.searchMenu}</span>
                <MiniArrow />
              </button>
            </div>

            <div className="eb-drawer-foot-info">
              <p>{d.hoursLine1}</p>
              <p>{d.hoursLine2}</p>
            </div>
          </div>

          <div className="eb-drawer-footer">
            <button
              type="button"
              className="eb-cta-fill eb-full-w"
              onClick={() => onOpen({ type: 'order' })}
            >
              <span>{d.orderCount(totalCount)}</span>
              <MiniArrow />
            </button>
          </div>
        </aside>
      )}

      {overlay?.type === 'menu' && (
        <aside className="eb-drawer eb-drawer-right" role="dialog" aria-modal="true" aria-label={d.houseMenu}>
          <div className="eb-drawer-head">
            <div>
              <span className="eb-drawer-eyebrow">{d.houseMenu}</span>
              <h2 className="eb-drawer-title">{d.menuSub}</h2>
            </div>
            <button type="button" className="eb-icon-btn" onClick={onClose} aria-label={d.close}>
              <CloseIcon />
            </button>
          </div>

          <div className="eb-tabs" role="tablist" aria-label={d.browse}>
            {(['all', 'burgers', 'sides', 'drinks'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={overlay.category === cat}
                className={`eb-tab ${overlay.category === cat ? 'active' : ''}`}
                onClick={() => onOpen({ type: 'menu', category: cat })}
              >
                {categoryLabel(cat)}
              </button>
            ))}
          </div>

          <div className="eb-drawer-body">
            <div className="eb-menu-list">
              {filteredMenu.map((item) => {
                const qty = qtyOf(item.id);
                const loc = localize(item);
                return (
                  <article key={item.id} className="eb-menu-row">
                    <div className="eb-menu-info">
                      <div className="eb-menu-meta">{loc.detail}</div>
                      <div className="eb-menu-title-line">
                        <h3>{loc.name}</h3>
                        <span className="eb-price">{formatPrice(item.price)}</span>
                      </div>
                      <p className="eb-menu-desc">{loc.description}</p>
                    </div>
                    <div className="eb-menu-action">
                      {qty > 0 ? (
                        <div className="eb-stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`− ${loc.name}`}
                          >
                            −
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`+ ${loc.name}`}
                          >
                            +
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="eb-add-btn"
                          onClick={() => onAdd(item)}
                        >
                          {d.add}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="eb-drawer-footer">
            <button
              type="button"
              className="eb-cta-fill eb-full-w"
              onClick={() => onOpen({ type: 'order' })}
            >
              <span>
                {totalCount > 0
                  ? d.reviewOrder(totalCount, formatPrice(subtotal))
                  : d.goToOrder}
              </span>
              <MiniArrow />
            </button>
          </div>
        </aside>
      )}

      {overlay?.type === 'order' && (
        <aside className="eb-drawer eb-drawer-right" role="dialog" aria-modal="true" aria-label={d.yourOrder}>
          <div className="eb-drawer-head">
            <div>
              <span className="eb-drawer-eyebrow">{d.yourOrder}</span>
              <h2 className="eb-drawer-title">
                {confirmedOrder ? d.orderSentTitle : d.readyToSear}
              </h2>
            </div>
            <button type="button" className="eb-icon-btn" onClick={onClose} aria-label={d.close}>
              <CloseIcon />
            </button>
          </div>

          <div className="eb-drawer-body">
            {confirmedOrder ? (
              <div className="eb-confirm-box">
                <p className="eb-drawer-eyebrow">{d.confirmation(confirmedOrder.code)}</p>
                <h3>{d.confirmHeading}</h3>
                <p>{d.confirmBody(confirmedOrder.mode, formatPrice(confirmedOrder.total))}</p>
                <div className="eb-confirm-actions">
                  <button
                    type="button"
                    className="eb-cta-outline"
                    onClick={() => {
                      setConfirmedOrder(null);
                      onOpen({ type: 'menu', category: 'burgers' });
                    }}
                  >
                    {d.browseMenu}
                  </button>
                  <button
                    type="button"
                    className="eb-cta-fill"
                    onClick={() => {
                      setConfirmedOrder(null);
                      onClose();
                    }}
                  >
                    {d.done}
                  </button>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="eb-empty-order">
                <p className="eb-menu-desc">{d.emptyOrder}</p>
                <div className="eb-quick-list">
                  {MENU_ITEMS.slice(0, 3).map((item) => {
                    const loc = localize(item);
                    return (
                      <div key={item.id} className="eb-quick-row">
                        <div>
                          <h4>{loc.name}</h4>
                          <span>{formatPrice(item.price)}</span>
                        </div>
                        <button
                          type="button"
                          className="eb-add-btn"
                          onClick={() => onAdd(item)}
                        >
                          {d.add}
                        </button>
                      </div>
                    );
                  })}
                </div>
                <button
                  type="button"
                  className="eb-cta-outline eb-full-w"
                  onClick={() => onOpen({ type: 'menu', category: 'all' })}
                >
                  <span>{d.seeFullMenu}</span>
                  <MiniArrow />
                </button>
              </div>
            ) : (
              <>
                <div className="eb-tabs eb-tabs-compact" role="tablist">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={fulfillment === 'pickup'}
                    className={`eb-tab ${fulfillment === 'pickup' ? 'active' : ''}`}
                    onClick={() => setFulfillment('pickup')}
                  >
                    {d.pickupTab}
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={fulfillment === 'delivery'}
                    className={`eb-tab ${fulfillment === 'delivery' ? 'active' : ''}`}
                    onClick={() => setFulfillment('delivery')}
                  >
                    {d.deliveryTab}
                  </button>
                </div>

                <div className="eb-cart-list">
                  {cart.map(({ item, qty }) => {
                    const loc = localize(item);
                    return (
                      <div key={item.id} className="eb-cart-row">
                        <div className="eb-cart-info">
                          <h4>{loc.name}</h4>
                          <span className="eb-price">
                            {formatPrice(item.price * qty)}
                          </span>
                        </div>
                        <div className="eb-stepper">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`− ${loc.name}`}
                          >
                            −
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, 1)}
                            aria-label={`+ ${loc.name}`}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  className="eb-text-link"
                  onClick={() => onOpen({ type: 'menu', category: 'all' })}
                >
                  {d.addMore}
                </button>

                <div className="eb-totals">
                  <div>
                    <span>{d.subtotal}</span>
                    <span className="eb-price">{formatPrice(subtotal)}</span>
                  </div>
                  {deliveryFee > 0 && (
                    <div>
                      <span>{d.delivery}</span>
                      <span className="eb-price">{formatPrice(deliveryFee)}</span>
                    </div>
                  )}
                  <div className="eb-total-final">
                    <span>{d.total}</span>
                    <span className="eb-price">{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                <form className="eb-form" id="eb-order-form" onSubmit={handleOrderSubmit}>
                  <label className="eb-field">
                    <span>{d.name}</span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder={d.namePh}
                    />
                  </label>
                  <label className="eb-field">
                    <span>{d.phone}</span>
                    <input
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                    />
                  </label>
                  {fulfillment === 'delivery' && (
                    <label className="eb-field">
                      <span>{d.address}</span>
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        placeholder={d.addressPh}
                      />
                    </label>
                  )}
                  <label className="eb-field">
                    <span>{d.note}</span>
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder={d.notePh}
                    />
                  </label>
                  {orderError && <p className="eb-error">{orderError}</p>}
                </form>
              </>
            )}
          </div>

          {!confirmedOrder && cart.length > 0 && (
            <div className="eb-drawer-footer">
              <button
                type="submit"
                form="eb-order-form"
                className="eb-cta-fill eb-full-w"
              >
                <span>{d.placeOrder(formatPrice(grandTotal))}</span>
                <MiniArrow />
              </button>
            </div>
          )}
        </aside>
      )}

      {overlay?.type === 'search' && (
        <div className="eb-search-panel" role="dialog" aria-modal="true" aria-label={d.searchMenu}>
          <div className="eb-search-head">
            <input
              ref={searchInputRef}
              type="search"
              className="eb-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={d.searchPh}
            />
            <button type="button" className="eb-icon-btn" onClick={onClose} aria-label={d.close}>
              <CloseIcon />
            </button>
          </div>
          <div className="eb-search-results">
            {searchResults.length === 0 ? (
              <p className="eb-menu-desc">{d.noResults(searchQuery)}</p>
            ) : (
              searchResults.map((item) => {
                const loc = localize(item);
                const q = qtyOf(item.id);
                return (
                  <div key={item.id} className="eb-quick-row">
                    <div>
                      <h4>{loc.name}</h4>
                      <span className="eb-search-sub">
                        {loc.detail} · {formatPrice(item.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="eb-add-btn"
                      onClick={() => onAdd(item)}
                    >
                      {q > 0 ? `${d.add} (${q})` : d.add}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {overlay?.type === 'chat' && (
        <aside className="eb-chat-panel" role="dialog" aria-modal="true" aria-label={t.nav.contact}>
          <div className="eb-drawer-head">
            <div>
              <span className="eb-drawer-eyebrow">{d.kitchenDesk}</span>
              <h2 className="eb-drawer-title eb-chat-title">{d.talkKitchen}</h2>
            </div>
            <button type="button" className="eb-icon-btn" onClick={onClose} aria-label={d.close}>
              <CloseIcon />
            </button>
          </div>

          <div className="eb-chat-topics">
            {t.topics.map((topic) => (
              <button
                key={topic.id}
                type="button"
                className={`eb-tab ${selectedTopic === topic.id ? 'active' : ''}`}
                onClick={() => setSelectedTopic(topic.id)}
              >
                {topic.label}
              </button>
            ))}
          </div>

          <p className="eb-chat-answer">{activeTopic.answer}</p>

          {chatSent ? (
            <div className="eb-confirm-box eb-confirm-compact">
              <p>{d.chatSent}</p>
              <button
                type="button"
                className="eb-cta-outline"
                onClick={() => setChatSent(false)}
              >
                {d.sendAnother}
              </button>
            </div>
          ) : (
            <form className="eb-form" onSubmit={handleChatSubmit}>
              <label className="eb-field">
                <span>{d.emailOpt}</span>
                <input
                  type="email"
                  value={chatEmail}
                  onChange={(e) => setChatEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              <label className="eb-field">
                <span>{d.message}</span>
                <textarea
                  rows={3}
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  placeholder={d.messagePh}
                />
              </label>
              {chatError && <p className="eb-error">{chatError}</p>}
              <button type="submit" className="eb-cta-fill eb-full-w">
                <span>{d.sendMessage}</span>
                <MiniArrow />
              </button>
            </form>
          )}
        </aside>
      )}
    </>
  );
}
