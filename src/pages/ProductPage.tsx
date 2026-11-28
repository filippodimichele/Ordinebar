import { Link, useOutletContext, useParams } from "react-router";
import type { Product } from "../types";

type ProductPageContext = {
    products: Product[];
    handleAdd: (id: string) => void;
    isLoading: boolean;
    loadError: string;
};

function ProductPage() {
    const { id } = useParams();
    const { products, handleAdd, isLoading, loadError } =
        useOutletContext<ProductPageContext>();

    const product = products.find((item) => item.id === id);

    if (isLoading) {
        return <p>Caricamento prodotto...</p>;
    }

    if (loadError) {
        return <p className="font-semibold text-red-600">{loadError}</p>;
    }

    if (!product) {
        return <p>Prodotto non trovato.</p>;
    }

    return (
        <section className="space-y-4">
            <h2 className="text-2xl font-bold">{product.name}</h2>

            <p>
                <span className="font-semibold">Categoria:</span> {product.category}
            </p>

            <p>
                <span className="font-semibold">Prezzo:</span> {product.price.toFixed(2)} €
            </p>

            <button
                onClick={() => handleAdd(product.id)}
                className="rounded-lg bg-blue-500 px-4 py-2 text-white"
            >
                Aggiungi all'ordine
            </button>

            <Link
                to="/"
                className="block text-blue-600 hover:underline"
            >
                Torna al menu
            </Link>
        </section>
    );
}

export default ProductPage;