'use client'
import React,{useRef,useState,useEffect} from 'react';
import toast from "react-hot-toast";
import Link from 'next/link';
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { generateLink } from "@/lib/generateLink";
import { useAutoPaste } from "@/hooks/useAutoPaste";

export default function Home() {

  const { data: session } = useSession();
  const isUser = !!session;

  const router = useRouter();

  const max_length=3;

  const [url, seturl] = useState("")
  const [shorturl, setshorturl] = useState("")
  const [generated, setgenerated] = useState("")
  const [copiedIndex, setCopiedIndex] = useState(null);

  const urlRef = useRef(null);
  const aliasRef = useRef(null);

  const [links, setLinks] = useState([]);
  const limitReached = links.length >= max_length ;

  const { autoPaste, setAutoPaste } = useAutoPaste(urlRef, seturl, session);

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [session, router]);
    
  const generate = async () => {

    if (!isUser && limitReached) {
      toast.error("Limit reached. Please register for unlimited links.");
      return;
    }

    const result = await generateLink({
      url,
      shorturl,
      isUser,
    });

    if (!result.success) return;

    const newShort = `${process.env.NEXT_PUBLIC_HOST}/${result.short}`;

    if (!isUser) {
      const stored = JSON.parse(localStorage.getItem("guestLinks")) || [];

      const updated = [
        {
          short: newShort,
          original: url,
          clicks: 0,
          date: new Date().toLocaleDateString(),
        },
        ...stored,
      ];

      localStorage.setItem("guestLinks", JSON.stringify(updated));
      setLinks(updated);
    }

    setgenerated(newShort);
    seturl("");
    setshorturl("");
  };


  useEffect(() => {
    if (!isUser) {
      const stored = JSON.parse(localStorage.getItem("guestLinks")) || [];
      setLinks(stored);
    }
  }, [isUser]);

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      toast.success("Copied to clipboard!")
      setTimeout(() => {
        setCopiedIndex(null);
      }, 1500);
    } catch (err) {
      toast.error("Failed to copy");
    }
  };

  return (
    <div>

      <div className='intro text-center text-[#C9CED6] md:mt-15 md:mb-5 md:px-6'>

        <div className='text-xl md:text-5xl font-extrabold bg-linear-to-r from-blue-500 from-30% via-pink-400 via-40% to-purple-500 to-90% bg-clip-text text-transparent'>
          <h1>More Than Just Short Links.</h1>
        </div>

        <div className='m-5 text-sm md:text-md'>
          <p>Minify gives you full control over your links with built-in analytics and a powerful dashboard.</p>
        </div>
        
        <div className=' flex flex-col md:flex-row md:justify-center md:items-center mx-10 md:mx-0'>
          <div className='border-4 bg-[#181E29] border-[#323E59] rounded-xl md:rounded-full md:flex md:items-center'>

            <div className='flex flex-col md:flex-row gap-3 py-3 md:p-5'>
              <img src="link.png" alt="link" className='hidden md:block' />
              <p onClick={()=>urlRef.current.focus()}>Enter the link here</p>
              <input ref={urlRef} type="text" className='outline-none text-pink-300 font-extralight md:w-75 px-10 md:px-0 text-center md:text-start'
              onChange={e =>{seturl(e.target.value)}} />
            </div>

            <div className='hidden md:flex gap-3 '>
              <p onClick={()=>isUser && aliasRef.current.focus()}>Custom URL</p>
              <input ref={aliasRef} disabled={!isUser} type="text" placeholder={isUser ? "" : "Login required"} className={` outline-none w-30 text-gray-400 ${isUser?"cursor-auto":"cursor-not-allowed"}`}
              onChange={e =>{setshorturl(e.target.value)}} />
            </div>

            <div className='mx-2 mb-2 md:mb-0'>
              <button onClick={generate} className="px-10 py-4 rounded-full bg-[#144EE3] text-white font-semibold text-sm hover:opacity-90 hover:scale-102 transition cursor-pointer">
                Shorten Now!
              </button>
            </div>

          </div>

        </div>

        <div className="flex flex-col items-center justify-center gap-2 m-2 md:m-5">

          <div className='flex gap-3 justify-center items-center mt-0 md:mt-3'>

            <label htmlFor="check" className="flex bg-[#181E29] cursor-pointer relative w-12 h-6 rounded-full border border-[#323E59]">
              <input type="checkbox" id='check' className='sr-only peer' checked={autoPaste} onChange={() => setAutoPaste(prev => !prev)} />
              <span className='w-2/5 h-4/5 bg-gray-600 absolute rounded-full left-1 top-0.5 peer-checked:bg-[#144EE3] peer-checked:left-6 transition-all duration-500'></span>
            </label>

            <p className="text-sm text-gray-400">Auto paste from clipboard</p>

          </div>
    
        <div className='mt-0 md:mt-3'>
          <p>You can create <span className='text-pink-500'>{max_length-links.length}</span> more links. Register Now to enjoy Unlimited usage</p>
        </div>
        
    
        
      </div>

      <div className=' mx-5 md:mx-30 text-start '>

        <div className='md:grid md:grid-cols-[2fr_3fr_1fr_1fr_1fr] gap-10 text-white bg-[#181E29] p-2 md:p-5 rounded-t-xl md:items-center'>
          <div className="col1">Short Link</div>
          <div className="col2 hidden md:block">Original Link</div>
          {/* <div className="col3">QR Code</div> */}
          <div className="col4 hidden md:block">Clicks</div>
          <div className="col5 hidden md:block">Status</div>
          <div className="col6 hidden md:block">Date</div>
        </div>

        {links.map((link, index) => (

          <div key={index} className='md:grid grid-cols-[2fr_3fr_1fr_1fr_1fr] gap-10 text-[#C9CED6] bg-[#181e296f] p-2 md:p-5 my-1 items-center'>

            <div className='flex items-center justify-between'>

              <Link href={link.short} target="_blank" className="text-blue-400">
                {link.short}
              </Link>

              <button onClick={() => handleCopy(link.short, index)}>
                <img src="copy.svg" alt="copy" className='bg-[#1C283F] p-2 rounded-full cursor-pointer '/> 
              </button>

            </div>

            <div className="truncate hidden md:block">{link.original}</div>

            <div className='hidden md:block'>{link.clicks}</div>

            <div className="text-green-400 hidden md:block">Active</div>

            <div className='hidden md:block'>{link.date}</div>

          </div>
        ))}

      </div>

      {/* (when limit reached) */}
      {limitReached && (
        <div className="absolute bottom-0 left-0 w-full p-10 ">
              
          <div className="absolute inset-0 backdrop-blur-md bg-linear-to-t from-[#0f172a] to-transparent" /> {/* self closing div */}

            <div className="relative flex items-center justify-center h-full text-white font-medium">

              <Link href="/register" className="text-blue-400 underline cursor-pointer">
                Register Now
              </Link>

              <span className="ml-1">to enjoy unlimited history</span>

            </div>
        </div>
      )}

      </div>
    </div>
  
  );
}
