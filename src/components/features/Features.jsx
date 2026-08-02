"use client";

import { motion } from "framer-motion";

export default function Features() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center gap-16 bg-white py-20">
      {/* 1. Reliable Delivery */}
      <div className="relative flex w-full max-w-2xl items-center justify-center border p-10">
        <h2 className="text-3xl font-bold text-[#3A2418]">Reliable Delivery</h2>

        {/* Floating Scroll Blob (e.g., Grain Leaf) */}
        <motion.div
          initial={{ opacity: 0, x: -50, scale: 0.8 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -50 }} // Disappears when scrolling past
          viewport={{ amount: 0.5, margin: "0px 0px -200px 0px" }} // Triggers when 50% in view
          className="absolute -left-20 h-24 w-24 rounded-full bg-green-200"
        >
          {/* Add your Grain SVG here */}
        </motion.div>
      </div>

      {/* 2. Quality Ingredients */}
      <div className="relative flex w-full max-w-2xl items-center justify-center border p-10">
        <h2 className="text-3xl font-bold text-[#3A2418]">
          Quality Ingredients
        </h2>

        {/* Floating Scroll Blob (e.g., Cookie) */}
        <motion.div
          initial={{ opacity: 0, x: 50, scale: 0.8 }}
          whileInView={{ opacity: 1, x: 0, scale: 1 }}
          viewport={{ amount: 0.5 }}
          className="absolute -right-20 h-24 w-24 rounded-full bg-orange-200"
        >
          {/* Add your Cookie SVG here */}
        </motion.div>
      </div>

      {/* 3. Customer Happiness */}
      <div className="relative flex w-full max-w-2xl items-center justify-center border p-10">
        <h2 className="text-3xl font-bold text-[#3A2418]">
          Customer Happiness
        </h2>
      </div>
    </section>
  );
}
