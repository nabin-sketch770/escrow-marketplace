export type Seller = {
  id: string;
  name: string;
  address: string;
  rating?: number;
  completedOrders?: number;
  verified?: boolean;
};

export type EscrowStatus =
  | 'PAID'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED';

export type TransactionState =
  | 'PENDING'
  | 'SUCCESS'
  | 'FAILED'
  | 'WALLET_REQUIRED';

export type Transaction = {
  state: TransactionState;
  message: string;
  hash?: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  cryptoPrice?: string;
  image: string;
  seller: Seller;
  rating: number;
  reviews: number;
  stock: number;
  specs: string[];
};

export type CartItem = {
  product: Product;
  quantity: number;
};

export type Order = {
  orderId: string;
  buyer: string;
  seller: Seller;
  items: CartItem[];
  totalAmount: number;
  paymentStatus: string;
  escrowStatus: EscrowStatus;
  orderStatus: string;
  createdAt: string;
};