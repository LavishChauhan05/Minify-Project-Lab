"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    const res = await fetch("/api/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Registered successfully!");
      router.push("/login");
    }
    else {
      alert(data.message || "Registration failed");
    }
  };

  return (
    <div className="flex items-center justify-center md:mt-20 text-white px-10 md:px-0">
      <div className="md:bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-6 text-center">Register</h2>

        <form onSubmit={handleRegister} className="flex flex-col gap-5">
          <input type="text" placeholder="Full Name" className="p-3 rounded-lg bg-gray-700 outline-none" onChange={(e) => setName(e.target.value)}/>

          <input type="email" placeholder="Email" className="p-3 rounded-lg bg-gray-700 outline-none" onChange={(e) => setEmail(e.target.value)}/>

          <input type="password" placeholder="Password" className="p-3 rounded-lg bg-gray-700 outline-none" onChange={(e) => setPassword(e.target.value)}/>

          <button type="submit" className="bg-green-600 hover:bg-green-700 p-3 rounded-lg font-semibold">
            Register
          </button>
        </form>

        <p className="text-center mt-5 text-sm text-gray-400">
          Already have an account?{" "}
          <a href="/login" className="text-green-400">
            Login
          </a>
        </p>
      </div>
    </div>
  );
}