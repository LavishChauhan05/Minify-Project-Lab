"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { generateLink } from "@/lib/generateLink";
import { useAutoPaste } from "@/hooks/useAutoPaste";

const Navbar = ({ generate }) => {
  const { data: session } = useSession();

  const urlRef = useRef(null);
  const aliasRef = useRef(null);

  const [url, seturl] = useState("");
  const [shorturl, setshorturl] = useState("");

  const { autoPaste, setAutoPaste } = useAutoPaste(urlRef, seturl);

  const [open, setOpen] = useState(false);

  const handleShorten = async () => {
    const res = await generateLink({
      url,
      shorturl,
      isUser: !!session,
    });

    if (!res.success) return;

    seturl("");
    setshorturl("");
  };

  return (
    <nav >

      <div className="p-4 md:p-8 flex justify-between items-center">

        <Link href={session ? "/dashboard" : "/"}>
          <h1 className="text-3xl font-extrabold bg-linear-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent cursor-pointer">
            Minify
          </h1>
        </Link>

        {/*  when logged in */}
        {session && (
          <div className='hidden md:flex justify-center items-center text-[#C9CED6]'>
            <div className='border-4 bg-[#181E29] border-[#323E59] rounded-full flex items-center'>

              <div className='flex gap-3 p-5'>
                <img src="link.png" alt="link" />
                <p onClick={()=>urlRef.current.focus()}>Enter the link here</p>
                <input ref={urlRef} type="text" className='outline-none text-pink-300 font-extralight w-75'
                onChange={e =>{seturl(e.target.value)}} />
              </div>

              <div className='flex gap-3 '>
                <p onClick={()=>aliasRef.current.focus()}>Custom URL</p>
                <input ref={aliasRef} type="text"  className={` outline-none w-30 text-red-500`}
                onChange={e =>{setshorturl(e.target.value)}} />
              </div>

              <div className='mx-2'>
                <button onClick={handleShorten} className="px-10 py-4 rounded-full bg-[#144EE3] text-white font-semibold text-sm hover:opacity-90 hover:scale-102 transition cursor-pointer">
                  Shorten Now!
                </button>
              </div>

            </div>
          </div>    
        )}

        <div className="relative">

          {session ? (
            <>
              <button onClick={() => setOpen(!open)} className="text-white bg-[#181E29] px-10 py-1 rounded-full border border-[#353C4A]">
                <div className="flex flex-row gap-5 items-center">

                  <div className="flex flex-col text-start">
                    <span className="text-sm text-[rgb(209,209,209)]">Welcome</span>
                    <span className="text-lg font-bold">{session.user?.name}</span>
                  </div>

                  <span className="text-lg text-white">
                    <img src={open ? "/up.svg" : "/down.svg"} alt="arrow" className="w-4 h-4"/>
                  </span>

                </div>
              </button>

              {open && (
                <div className="absolute right-0 mt-2 w-48 bg-[#181E29] border border-[#353C4A] rounded-xl">

                  <div className="p-3 text-gray-300 text-sm border-b border-[#353C4A]">
                    {session.user?.email}
                  </div>

                  <button onClick={() => signOut({ callbackUrl: "/" })} className="w-full text-left px-4 py-3 text-red-400 hover:bg-[#222a3a]">
                    Sign out
                  </button>

                </div>
              )}
            </>
          ) : (
            <div className="flex items-center">

              <Link href="/login">
                <button className="flex items-center gap-1 text-white bg-[#181E29] px-5 py-3 border-2 border-[#353C4A] font-semibold text-sm hover:opacity-90 hover:scale-105 transition rounded-full cursor-pointer   ">
                  Login
                  <img src="login.svg" alt="login" width={25} />
                </button>
              </Link>

              <Link href="/register" className="hidden md:block">
                <button className="ml-4 px-10 py-4 rounded-full bg-[#144EE3] shadow-[4px_6px_12px_rgba(20,78,227,0.6)] text-white font-semibold text-sm hover:opacity-90 hover:scale-105 transition cursor-pointer">
                  Register Now
                </button>
              </Link>

            </div>
          )}

        </div>
      </div>
      
      {session && (
          <div className='flex flex-col md:hidden justify-center items-center text-[#C9CED6]'>
            <div className='border-4 bg-[#181E29] border-[#323E59] rounded-xl flex flex-col items-center px-10'>

              <div className='flex gap-3 p-1'>
                <input type="text" className='outline-none text-pink-300 font-extralight w-40 text-center'
                onChange={e =>{seturl(e.target.value)}} placeholder="Enter the link here"/>
              </div>

              <div className='flex gap-3 '>
                <input type="text"  className={` outline-none w-30 text-red-500 text-center`}
                onChange={e =>{setshorturl(e.target.value)}} placeholder="Custom URL"/>
              </div>

              <div className='m-2'>
                <button onClick={handleShorten} className="px-10 py-4 rounded-full bg-[#144EE3] text-white font-semibold text-sm hover:opacity-90 hover:scale-102 transition cursor-pointer">
                  Shorten Now!
                </button>
              </div>

            </div>
          </div>    
        )}

      {session ? <div className='hidden md:flex gap-3 justify-center items-center'>

            <label htmlFor="check" className="flex bg-[#181E29] cursor-pointer relative w-12 h-6 rounded-full border border-[#323E59]">
              <input type="checkbox" id='check' className='sr-only peer' checked={autoPaste} onChange={() => setAutoPaste(prev => !prev)} />
              <span className='w-2/5 h-4/5 bg-gray-600 absolute rounded-full left-1 top-0.5 peer-checked:bg-[#144EE3] peer-checked:left-6 transition-all duration-500'></span>
            </label>

            <p className="text-sm text-gray-400">Auto paste from clipboard</p>

          </div> : <></>}

    </nav>
  );
};

export default Navbar;



      













{/* <div className='flex gap-3 justify-center items-center mt-3'>

            <label htmlFor="check" className="flex bg-[#181E29] cursor-pointer relative w-12 h-6 rounded-full border border-[#323E59]">
              <input type="checkbox" id='check' className='sr-only peer' checked={autoPaste} onChange={() => setAutoPaste(prev => !prev)} />
              <span className='w-2/5 h-4/5 bg-gray-600 absolute rounded-full left-1 top-0.5 peer-checked:bg-[#144EE3] peer-checked:left-6 transition-all duration-500'></span>
            </label>

            <p className="text-sm text-gray-400">Auto paste from clipboard</p>

          </div> */}