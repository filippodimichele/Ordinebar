
import { useEffect, useState } from "react";
import formatPrice from "./utils/formatPrice";
import type { Checkout, OrderItem, ConfirmedOrder, Product } from "./types";
import { env } from "./utils/env";
import { Link, Outlet } from "react-router";
import { ChefHat, ClipboardCheck, ShoppingBasket } from "lucide-react"; 

function App() {
    const [order, setOrder] = useState<OrderItem[]>([]);
    const [confirmation, setConfirmation] = useState("");
    const [orderError, setOrderError] = useState("");
    const [pendingOrders, setPendingOrders] = useState<ConfirmedOrder[]>([]);
    const [isOrdersLoading, setIsOrdersLoading] = useState(true);
    const [ordersError, setOrdersError] = useState("");

    const [products, setProducts] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState(
        localStorage.getItem("menuSearch") ?? ""
    );
    const [isSearching, setIsSearching] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [productError, setProductError] = useState("");
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [collectionError, setCollectionError] = useState("");

    useEffect(() => {
        async function fetchOrders() {
            try {
                const response = await fetch(`${env.backendUrl}/orders`);

                if (!response.ok) {
                    throw new Error();
                }

                const data: ConfirmedOrder[] = await response.json();
                setPendingOrders(data);
            } catch {
                setOrdersError("Impossibile caricare gli ordini.");
            } finally {
                setIsOrdersLoading(false);
            }
        }

        fetchOrders();
    }, []);

    useEffect(() => {
        async function fetchProducts() {
            const savedQuery = localStorage.getItem("menuSearch") ?? "";

            setSearchQuery(savedQuery);
            setIsLoading(true);

            await handleSearch(savedQuery);

            setIsLoading(false);
        }

        fetchProducts();
    }, []);

    const productsById = new Map(
        products.map((product) => [product.id, product])
    );

    const recreationOrdersCount = pendingOrders.filter(
        (pendingOrder) => pendingOrder.ritiro === "ricreazione"
    ).length;

    const recreationFull = recreationOrdersCount >= 3;

    // calcolo del totale corrente del carrello
    const total = order.reduce((sum, item) => {
        const product = productsById.get(item.productId);

        return sum + (product ? product.price * item.quantity : 0);
    }, 0);

    // aggiunta di un prodotto al database
    async function handleAddProduct(productData: Omit<Product, "id">) {
        setProductError("");

        try {
            const response = await fetch(`${env.backendUrl}/ordinebar`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(productData),
            });

            if (!response.ok) {
                throw new Error();
            }

            const newProduct: Product = await response.json();

            setProducts((prevProducts) => [...prevProducts, newProduct]);
        } catch {
            setProductError("Errore durante l'aggiunta del prodotto.");
        }
    }

    // modifica di un prodotto nel database
    async function handleUpdateProduct(
        id: string,
        productData: Omit<Product, "id">
    ) {
        setProductError("");

        try {
            const response = await fetch(`${env.backendUrl}/ordinebar/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ id, ...productData }),
            });

            if (!response.ok) {
                throw new Error();
            }

            const updatedProduct: Product = await response.json();

            setProducts((prevProducts) =>
                prevProducts.map((product) =>
                    product.id === id ? updatedProduct : product
                )
            );

            setEditingProduct(null);
        } catch {
            setProductError("Errore durante la modifica del prodotto.");
        }
    }

    // eliminazione di un prodotto dal database
    async function handleDeleteProduct(id: string) {
        setProductError("");

        try {
            const response = await fetch(`${env.backendUrl}/ordinebar/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error();
            }

            setProducts((prevProducts) =>
                prevProducts.filter((product) => product.id !== id)
            );

            setOrder((prevOrder) =>
                prevOrder.filter((item) => item.productId !== id)
            );

            if (editingProduct?.id === id) {
                setEditingProduct(null);
            }
        } catch {
            setProductError("Errore durante l'eliminazione del prodotto.");
        }
    }

    // aggiunta di prodotti al carrello con limite massimo di quantità
    function handleAdd(id: string) {
        setConfirmation("");
        setOrderError("");

        setOrder((prevOrder) => {
            const existingItem = prevOrder.find(
                (item) => item.productId === id
            );

            if (existingItem && existingItem.quantity >= 5) {
                return prevOrder;
            }

            return existingItem
                ? prevOrder.map((item) =>
                    item.productId === id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
                : [...prevOrder, { productId: id, quantity: 1 }];
        });
    }

    // aggiornamento delle quantità e rimozione dei prodotti dal carrello
    function handleQuantityChange(id: string, change: number) {
        setConfirmation("");
        setOrderError("");

        setOrder((prevOrder) =>
            prevOrder
                .map((item) =>
                    item.productId === id
                        ? { ...item, quantity: Math.min(item.quantity + change, 5) }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
    }

    // creazione e registrazione di un ordine confermato
    async function handleConfirmOrder(checkout: Checkout, finalTotal: number): Promise<boolean> {
        setConfirmation("");
        setOrderError("");

        if (
            checkout.ritiro === "ricreazione" &&
            pendingOrders.filter(
                (pendingOrder) => pendingOrder.ritiro === "ricreazione"
            ).length >= 3
        ) {
            setOrderError("La ricreazione è al completo. Seleziona il ritiro a pranzo.");
            return false;
        }



        const confirmedOrder: ConfirmedOrder = {
            id: Date.now(),
            nome: checkout.nome.trim(),
            classe: checkout.classe.trim(),
            ritiro: checkout.ritiro,
            pagamento: checkout.pagamento,
            note: checkout.note.trim(),
            products: order.map((item) => {
                const product = productsById.get(item.productId)!;

                return {
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    quantity: item.quantity,
                };
            }),
            total: finalTotal,

        };

        try {
            const response = await fetch(`${env.backendUrl}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(confirmedOrder),
            });

            if (!response.ok) {
                throw new Error();
            }

            const savedOrder: ConfirmedOrder = await response.json();

            setPendingOrders((prevOrders) => [...prevOrders, savedOrder]);

            setConfirmation(
                `Ordine per ${savedOrder.nome} (${savedOrder.classe}), ritiro a ${savedOrder.ritiro}, ${savedOrder.pagamento}: ${formatPrice(savedOrder.total)}`
            );

            setOrder([]);
            return true;
        } catch {
            setOrderError("Errore durante il salvataggio dell'ordine.");
            return false;
        }
    }
    async function handleSearch(query: string) {
        setIsSearching(true);
        setLoadError("");

        const trimmedQuery = query.trim();

        localStorage.setItem("menuSearch", trimmedQuery);
        setSearchQuery(trimmedQuery);

        try {
            if (!trimmedQuery) {
                const response = await fetch(`${env.backendUrl}/ordinebar`);

                if (!response.ok) {
                    throw new Error();
                }

                const data: Product[] = await response.json();
                setProducts(data);
                return;
            }

            const encodedQuery = encodeURIComponent(trimmedQuery);

            const [nameResponse, categoryResponse] = await Promise.all([
                fetch(
                    `${env.backendUrl}/ordinebar?name:contains=${encodedQuery}`
                ),
                fetch(
                    `${env.backendUrl}/ordinebar?category:contains=${encodedQuery}`
                ),
            ]);

            if (!nameResponse.ok || !categoryResponse.ok) {
                throw new Error();
            }

            const nameResults: Product[] = await nameResponse.json();
            const categoryResults: Product[] = await categoryResponse.json();

            const results = new Map<string, Product>();

            [...nameResults, ...categoryResults].forEach((product) => {
                results.set(product.id, product);
            });

            setProducts([...results.values()]);
        } catch {
            setLoadError("Errore durante la ricerca dei prodotti.");
        } finally {
            setIsSearching(false);
        }
    }
    // rimozione di un ordine dopo il ritiro
    async function handleOrderCollected(id: number) {
        setCollectionError("");

        try {
            const response = await fetch(`${env.backendUrl}/orders/${id}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error();
            }

            setPendingOrders((prevOrders) =>
                prevOrders.filter((item) => item.id !== id)
            );
        } catch {
            setCollectionError("Errore durante l'eliminazione dell'ordine.");
        }
    }

    return (
        <main className="mx-auto max-w-2xl space-y-8 p-6">
            <h1 className="text-center text-3xl font-bold">
                Il bar della scuola
            </h1>
            <nav className="flex justify-center gap-4">
                <Link to="/" className="flex items-center gap-2 bg-amber-500 px-4 py-2">
                    <ChefHat size={18} />
                    Menu
                </Link>

                <Link
                    to="/ordine"
                    className="rounded-lg bg-blue-200 px-4 py-2 flex items-center gap-2 "
                >
                    <ShoppingBasket size={16} />
                    Il tuo ordine
                </Link>

                <Link
                    to="/ordini"
                    className="rounded-lg  px-4 py-2 bg-green-500 flex items-center gap-2" >
                        <ClipboardCheck size={16} />
                    Ordini da ritirare
                </Link>
            </nav>

            {/* serve ad inserire la pagina figlia */}
            <Outlet
                context={{
                    products,
                    order,
                    total,
                    handleAdd,
                    handleQuantityChange,
                    isLoading,
                    loadError,
                    productError,
                    editingProduct,
                    handleAddProduct,
                    handleUpdateProduct,
                    handleDeleteProduct,
                    setEditingProduct,
                    confirmation,
                    orderError,
                    isOrdersLoading,
                    ordersError,
                    collectionError,
                    recreationFull,
                    handleConfirmOrder,
                    handleOrderCollected,
                    pendingOrders,
                    searchQuery,
                    isSearching,
                    handleSearch,
                    setSearchQuery,

                }}
            />
        </main>
    );
}

export default App;
