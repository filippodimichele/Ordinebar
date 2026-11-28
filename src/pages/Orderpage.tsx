import { Link, useOutletContext } from "react-router";
import Order from "../components/Order";
import type { Product, OrderItem, Checkout } from "../types";
import CheckoutForm from "../components/CheckoutForm";
import { ArrowLeft} from "lucide-react";

type OrderPageContext = {
    order: OrderItem[];
    products: Product[];
    total: number;
    handleQuantityChange: (id: string, change: number) => void;
    handleConfirmOrder: (
        checkout: Checkout,
        finalTotal: number
    ) => Promise<boolean>;
    orderError: string;
    confirmation: string;
    recreationFull: boolean;

};

function OrderPage() {
    const {
        order,
        products,
        total,
        handleQuantityChange,
        handleConfirmOrder,
        orderError,
        confirmation,
        recreationFull,
    } = useOutletContext<OrderPageContext>();

    return (
        <section className="space-y-4">
            <h2 className="text-2xl font-bold">Il tuo ordine</h2>

            <Order
                order={order}
                products={products}
                total={total}
                onQuantityChange={handleQuantityChange}
            />

            <section className="space-y-4">
                <h2 className="text-2xl font-bold">Conferma ordine</h2>

                <CheckoutForm
                    onSubmit={handleConfirmOrder}
                    disabled={order.length === 0}
                    total={total}
                    error={orderError}
                    recreationFull={recreationFull}
                />

                {confirmation && (
                    <p className="font-semibold text-green-800">
                        {confirmation}
                    </p>
                )}
            </section>

            <Link
                to="/"
                className="inline-block rounded-lg bg-gray-200 px-4 py-2"
            >
                <ArrowLeft size={18} />
                Torna al menu
            </Link>
        </section>
    );
}

export default OrderPage;