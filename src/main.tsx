import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { createBrowserRouter, RouterProvider } from "react-router";
import MenuPage from "./pages/MenuPage.tsx";
import OrderPage from "./pages/Orderpage.tsx";
import PendingOrdersPage from "./pages/PendingOrdersPage";
import ProductPage from "./pages/ProductPage";
import OrderDetailPage from './pages/OrderDetailPage'

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                path: "ordine",
                element: <OrderPage />,
            },

            {
                index: true,
                element: <MenuPage />
            },
            {
                path: "ordini",
                element: <PendingOrdersPage />,
            },
            {
                path: "/prodotto/:id",
                element: <ProductPage />,
            },
            {
    path: '/ordini/:id',
    element: <OrderDetailPage />
}
        ],
    },
])
createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <RouterProvider router={router} />
    </StrictMode>
);