import { CartItem, Order, Product } from '@/types/ecommerce';
import { products as seedProducts, sampleOrder } from '@/lib/mock-data';

const CART_KEY = 'escrowmarket_cart_v1';
const PRODUCTS_KEY = 'escrowmarket_products_v1';
const ORDERS_KEY = 'escrowmarket_orders_v1';

export const getCart = (): CartItem[] => {
  if (typeof window === 'undefined') return [];
  try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch { return []; }
};

export const saveCart = (cart: CartItem[]) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

export const addToCart = (product: Product, quantity = 1) => {
  const cart = getCart();
  const existing = cart.find(i => i.product.id === product.id);
  if (existing) existing.quantity += quantity;
  else cart.push({ product, quantity });
  saveCart(cart);
  return cart;
};

export const removeFromCart = (productId: string) => saveCart(getCart().filter(i => i.product.id !== productId));

export const updateCartQuantity = (productId: string, quantity: number) => {
  const cart = getCart().map(i => i.product.id === productId ? { ...i, quantity } : i).filter(i => i.quantity > 0);
  saveCart(cart);
  return cart;
};

export const getProducts = (): Product[] => {
  if (typeof window === 'undefined') return seedProducts;
  try {
    const custom = JSON.parse(localStorage.getItem(PRODUCTS_KEY) || '[]');
    return [...custom, ...seedProducts.filter(p => !custom.some((c: Product) => c.id === p.id))];
  } catch { return seedProducts; }
};

export const saveProduct = (product: Product) => {
  const current = getProducts().filter(p => !seedProducts.some(s => s.id === p.id));
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify([...current, product]));
};

export const getOrders = (): Order[] => {
  if (typeof window === 'undefined') return [sampleOrder];
  try {
    const saved: Order[] = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]');
    return saved.length ? saved : [sampleOrder];
  } catch { return [sampleOrder]; }
};

export const saveOrder = (order: Order) => {
  const orders = getOrders().filter(o => o.orderId !== order.orderId);
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders]));
};

export const getOrder = (id: string) => getOrders().find(o => o.orderId === id);

export const createOrderId = () => `ORD-${Math.random().toString(16).slice(2, 8).toUpperCase()}`;
