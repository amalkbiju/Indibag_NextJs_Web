import React from "react";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold mb-6">About Us</h1>
      <div className="max-w-2xl text-center">
        <p className="mb-4">
          Welcome to Indibag, your premier destination for high-quality bags and
          accessories. We are committed to providing stylish, durable, and
          functional products that meet your everyday needs.
        </p>
        <p className="mb-4">
          Our mission is to combine traditional craftsmanship with modern
          design, creating bags that are both beautiful and practical. Each
          product is carefully selected to ensure the highest quality standards.
        </p>
        <p>
          Founded with a passion for excellence, we continue to innovate and
          bring you the best in bag design and functionality.
        </p>
      </div>
    </div>
  );
}
