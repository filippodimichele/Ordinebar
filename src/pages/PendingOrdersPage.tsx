import { useOutletContext } from "react-router";
import PendingOrders from "../components/PendingOrders";
import type { ConfirmedOrder } from "../types";

type PendingOrdersPageContext = {
    pendingOrders: ConfirmedOrder[];
    isOrdersLoading: boolean;
    ordersError: string;
    collectionError: string;
    handleOrderCollected: (id: number) => Promise<void>;
};

function PendingOrdersPage() {
    const {
        pendingOrders,
        isOrdersLoading,
        ordersError,
        collectionError,
        handleOrderCollected,
    } = useOutletContext<PendingOrdersPageContext>();

    

    return (
        <section className="space-y-4">
            <h2 className="text-2xl font-bold">Ordini da ritirare</h2>

            {isOrdersLoading ? (
                <p>Caricamento ordini...</p>
            ) : ordersError ? (
                <p className="font-semibold text-red-600">{ordersError}</p>
            ) : (
                <>
                    {collectionError && (
                        <p className="font-semibold text-red-600">
                            {collectionError}
                        </p>
                    )}
                    

                    <PendingOrders
                        orders={pendingOrders}
                        onCollected={handleOrderCollected}
                    />
                </>
            )}
        </section>
    );
}

export default PendingOrdersPage;