export type Role = 'ROLE_CUSTOMER' | 'ROLE_ADMIN';
export type PaymentMethod = 'YAPE' | 'PLIN';
export type OrderStatus = 'PENDING_PAYMENT' | 'PAID' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface ProductVariant {
    id: string;
    size: string;
    stock: number;
}

export interface Product {
    id: string;
    title: string;
    description: string;
    price: number;
    imageUrl: string;
    variants: ProductVariant[];
}

export interface CreateProductRequest {
    title: string;
    description: string;
    price: number;
    imageUrl: string;
    variants: Array<{
        size: string;
        stock: number;
    }>;
}

export interface CreateOrderRequest {
    customerName: string;
    phone: string;
    shippingAddress: string;
    district: string;
    reference?: string;
    paymentMethod: PaymentMethod;
    yapeApprovalCode?: string;
    items: Array<{
        variantId: string;
        quantity: number;
    }>;
}

export interface OrderItem {
    productTitle: string;
    size: string;
    unitPrice: number;
    quantity: number;
}

export interface Order {
    id: string;
    status: OrderStatus;
    paymentMethod: PaymentMethod;
    customerName: string;
    phone: string;
    shippingAddress: string;
    district: string;
    reference?: string;
    yapeApprovalCode: string | null;
    total: number;
    createdAt: string;
    items: OrderItem[];
}

export interface AuthResponse {
    accessToken: string;
    tokenType: string;
    userId: string;
    email:string;
    fullName: string;
    phone?: string;
    role:Role;
}

export interface CartItem {
    productId: string;
    variantId: string;
    title: string;
    size: string;
    price: number;
    imageUrl: string;
    quantity: number;
    maxStock: number;
}

export interface PageResponse<T>{
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number; //página actual :v
    size: number;
    first: boolean;
    last: boolean;
}

export interface UpdateProductRequest{
    price?: number;
    active?: boolean;
    variants?: Array<{
        variantId: string;
        stock: number;
    }>;
}
