"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn, useSession, signOut } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const { data: session } = useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [session]);

  // If already logged in
  if (session) {
    return (
      <div className="text-white text-center mt-10">
        <p>Signed in as {session.user.email}</p>
        <button onClick={() => signOut()} className="mt-4 px-5 py-2 bg-red-500 rounded">
          Logout
        </button>
      </div>
    );
  }

  const handleLogin = async (e) => {
    e.preventDefault();

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      alert("Invalid email or password");
    } 
    else {
      window.location.href = "/dashboard";
    }
  };

  return (
    <div className="flex items-center justify-center px-10 md:mt-15 text-white">
      <div className="md:bg-gray-800 p-8 rounded-2xl shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold mb-6 text-center">Login</h2>

        {/* Email/Password Login */}
        <form onSubmit={handleLogin} className="flex flex-col gap-5">

          <input type="email" placeholder="Email" className="p-3 rounded-lg bg-gray-700 outline-none" onChange={(e) => setEmail(e.target.value)}/>

          <input type="password" placeholder="Password" className="p-3 rounded-lg bg-gray-700 outline-none" onChange={(e) => setPassword(e.target.value)}/>

          <button type="submit" className="bg-blue-600 hover:bg-blue-700 cursor-pointer p-3 rounded-lg font-semibold">
            Login
          </button>

        </form>

        {/* Divider */}
        <div className="my-4 flex items-center">
          <div className="grow h-px bg-gray-600"></div>
          <span className="mx-2 text-gray-400 text-sm">OR</span>
          <div className="grow h-px bg-gray-600"></div>
        </div>

        {/* ✅ OAuth Login */}
        <button onClick={() => signIn("google", { callbackUrl: "/dashboard" })} className="cursor-pointer bg-white text-black p-3 rounded-lg font-semibold flex items-center justify-center gap-2 w-full mb-2">
          <img src="google.png" className="w-5" />
          Continue with Google
        </button>

        <button onClick={() => signIn("github", { callbackUrl: "/dashboard" })} className="cursor-pointer bg-black text-white p-3 rounded-lg font-semibold flex items-center justify-center gap-2 w-full">
          <img src="github.png" className="w-5" />
          Continue with GitHub
        </button>

        {/* Register */}
        <p className="text-center mt-5 text-sm text-gray-400">
          Don’t have an account?{" "}
          <Link href="/register" className="text-blue-400 hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}