import { Link, useOutletContext } from "react-router";
import Menu from "../components/Menu";
import type { Product, OrderItem } from "../types";
import ProductManagement from "../components/ProductManagement";
import { AutoSkeleton } from "auto-skeleton-react";
import {  ShoppingCart, Search} from "lucide-react";


type MenuPageContext = {
    products: Product[];
    order: OrderItem[];
    handleAdd: (id: string) => void;
    handleDeleteProduct: (id: string) => void;
    setEditingProduct: (product: Product | null) => void;
    isLoading: boolean;
    loadError: string;
    productError: string;
    editingProduct: Product | null;
    handleAddProduct: (productData: Omit<Product, "id">) => void;
    handleUpdateProduct: (
        id: string,
        productData: Omit<Product, "id">
    ) => void;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    isSearching: boolean;
    handleSearch: (query: string) => Promise<void>;

};
const skeletonProducts: Product[] = [
    { id: "skeleton-1", name: "Prodotto", price: 0, category: "panini" },
    { id: "skeleton-2", name: "Prodotto", price: 0, category: "panini" },
    { id: "skeleton-3", name: "Prodotto", price: 0, category: "bevande" },
    { id: "skeleton-4", name: "Prodotto", price: 0, category: "bevande" },
    { id: "skeleton-5", name: "Prodotto", price: 0, category: "dolci" },
];

function MenuPage() {
    const {
        products,
        order,
        handleAdd,
        handleDeleteProduct,
        setEditingProduct,
        isLoading,
        loadError,
        productError,
        editingProduct,
        handleAddProduct,
        handleUpdateProduct,
        searchQuery,
        setSearchQuery,
        isSearching,
        handleSearch,
    } = useOutletContext<MenuPageContext>();


    return (

        <section className="space-y-4">
            <h2 className="text-2xl font-bold ">

                Menu</h2>

            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    handleSearch(searchQuery);
                }}
                className="flex gap-2"
            >
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Cerca per nome o categoria..."
                    className="flex-1 rounded-lg border border-gray-300 px-4 py-2"
                />

                <button
                    type="submit"
                    disabled={isSearching}
                    className="flex items-center gap-2 rounded-lg bg-blue-500 px-4 py-2 text-white disabled:opacity-50"
                >
                    <Search size={16} />
                    {isSearching ? "Ricerca..." : "Cerca"}
                </button>
            </form>

            <ProductManagement
                onAdd={handleAddProduct}
                onUpdate={handleUpdateProduct}
                editingProduct={editingProduct}
                onCancelEdit={() => setEditingProduct(null)}
                error={productError}
            />

            {loadError ? (
                <p className="font-semibold text-red-600">{loadError}</p>
            ) : (
                <AutoSkeleton loading={isLoading}>
                    <Menu
                        products={isLoading ? skeletonProducts : products}
                        onAdd={handleAdd}
                        onEdit={setEditingProduct}
                        onDelete={handleDeleteProduct}
                        order={order}
                    />
                </AutoSkeleton>
            )}
            <Link
                to="/ordine"
                className="inline-block rounded-lg bg-blue-500 px-4 py-2 text-white"
            >
                <ShoppingCart size={18} />
                Vai al tuo ordine
            </Link>
        </section>
    );
}

export default MenuPage;