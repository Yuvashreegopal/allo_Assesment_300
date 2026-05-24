"use client";

import { useEffect, useState } from "react";

export default function Home() {

  const [products, setProducts] = useState<any[]>([]);
  const [timers, setTimers] = useState<any>({});

  async function fetchProducts() {

    const res = await fetch("/api/products");

    const data = await res.json();

    setProducts(data);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {

    const interval = setInterval(() => {

      setTimers((prev: any) => {

        const updated = { ...prev };

        Object.keys(updated).forEach((key) => {

          if (updated[key] > 0) {
            updated[key] -= 1;
          }

        });

        return updated;
      });

    }, 1000);

    return () => clearInterval(interval);

  }, []);

  async function reserveProduct(
    productId: string,
    warehouseId: string
  ) {

    const res = await fetch("/api/reserve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productId,
        warehouseId,
      }),
    });

    const data = await res.json();

    alert(data.message || data.error);

    const key = `${productId}-${warehouseId}`;

    setTimers((prev: any) => ({
      ...prev,
      [key]: 300,
    }));

    fetchProducts();
  }

  return (
    <div className="p-10 bg-black min-h-screen text-white">

      <h1 className="text-4xl font-bold mb-8">
        Products
      </h1>

      <div className="grid gap-8">

        {products.map((product: any) => (

          <div
            key={product.id}
            className="border border-gray-700 p-6 rounded-xl"
          >

            <h2 className="text-3xl font-semibold mb-6">
              {product.name}
            </h2>

            <div className="space-y-6">

              {product.inventories.map((inventory: any) => {

                const available =
                  inventory.totalStock -
                  inventory.reservedStock;

                const timerKey =
                  `${product.id}-${inventory.warehouseId}`;

                const timeLeft =
                  timers[timerKey];

                return (

                  <div
                    key={inventory.id}
                    className="border border-gray-800 p-4 rounded-lg"
                  >

                    <p className="text-lg">
                      Warehouse:
                      {" "}
                      <span className="font-semibold">
                        {inventory.warehouse.name}
                      </span>
                    </p>

                    <p className="mt-1 text-lg">
                      Available Stock:
                      {" "}
                      <span className="font-semibold">
                        {available}
                      </span>
                    </p>

                    <button
                      onClick={() =>
                        reserveProduct(
                          product.id,
                          inventory.warehouseId
                        )
                      }
                      disabled={available <= 0}
                      className="bg-white text-black px-5 py-2 rounded-lg mt-4 font-semibold disabled:bg-gray-500"
                    >
                      Reserve
                    </button>

                    {
                      timeLeft > 0 && (
                        <p className="mt-3 text-green-400">
                          Reserved for:
                          {" "}
                          {Math.floor(timeLeft / 60)}:
                          {(timeLeft % 60)
                            .toString()
                            .padStart(2, "0")}
                        </p>
                      )
                    }

                  </div>

                );
              })}

            </div>

          </div>

        ))}

      </div>

    </div>
  );
}