import { Link, useOutletContext, useParams } from "react-router";
import type { ConfirmedOrder } from "../types";
import formatPrice from "../utils/formatPrice";

type OrderDetailPageContext = {
    pendingOrders: ConfirmedOrder[];
    isOrdersLoading: boolean;
    ordersError: string;
};

function OrderDetailPage() {
    const { id } = useParams();
    const { pendingOrders, isOrdersLoading, ordersError } =
        useOutletContext<OrderDetailPageContext>();

const order = pendingOrders.find((item) => String(item.id) === id);
    if (isOrdersLoading) {
        return <p>Caricamento ordine...</p>;
    }

    if (ordersError) {
        return <p className="font-semibold text-red-600">{ordersError}</p>;
    }

    if (!order) {
        return <p>Ordine non trovato o già ritirato.</p>;
    }

    const subtotal = order.products.reduce(
        (sum, product) => sum + product.price * product.quantity,
        0
    );

    const discount = subtotal - order.total;

    return (
        <section className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">Dettaglio ordine</h2>

                <Link to="/ordini" className="text-blue-600 hover:underline">
                    Torna agli ordini
                </Link>
            </div>

            <article className="space-y-4 rounded-2xl border border-gray-300 p-4">
                <div className="space-y-1">
                    <h3 className="font-bold">
                        {order.nome} ({order.classe})
                    </h3>

                    <p className="text-sm text-gray-500">
                        Ritiro: {order.ritiro}
                    </p>

                    <p className="text-sm text-gray-500">
                        Pagamento: {order.pagamento}
                    </p>

                    {order.note && (
                        <p className="text-sm text-gray-500">
                            Note: {order.note}
                        </p>
                    )}
                </div>

                <div className="space-y-2">
                    {order.products.map((product) => (
                        <div
                            key={product.productId}
                            className="flex justify-between gap-4"
                        >
                            <span>
                                {product.name} × {product.quantity}
                            </span>

                            <span>
                                {formatPrice(product.price * product.quantity)}
                            </span>
                        </div>
                    ))}
                </div>

                <div className="space-y-1 border-t border-gray-300 pt-3">
                    <div className="flex justify-between gap-4 text-sm">
                        <span>Subtotale</span>
                        <span>{formatPrice(subtotal)}</span>
                    </div>

                    {discount > 0 && (
                        <div className="flex justify-between gap-4 text-sm text-green-600">
                            <span>Sconto applicato</span>
                            <span>-{formatPrice(discount)}</span>
                        </div>
                    )}

                    <div className="flex justify-between gap-4 font-bold">
                        <span>Totale</span>
                        <span>{formatPrice(order.total)}</span>
                    </div>
                </div>
            </article>
        </section>
    );
}

export default OrderDetailPage;