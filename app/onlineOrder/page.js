"use client";
import React, { useEffect } from "react";
import { useRestaurantStore } from "../Components/RestaurantOrderingSystem/store/restaurantStore";

export default function Page() {
  const { setOrderSource } = useRestaurantStore();

  useEffect(() => {
    setOrderSource("catering");
  }, [setOrderSource]);

  return (
    <div>
      <h1> Online order</h1>
    </div>
  );
}
