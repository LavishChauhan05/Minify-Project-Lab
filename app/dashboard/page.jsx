// npm install recharts

"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useState } from "react";
import toast from "react-hot-toast";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Dashboard() {

  const [links, setLinks] = useState([]);

  const [activeTab, setActiveTab] = useState("history");

  const { data: session, status } = useSession();
  const router = useRouter();

  const [copiedIndex, setCopiedIndex] = useState(null);

  const tabs = [
  { key: "history", label: "History", icon: "/history.svg" },
  { key: "statistics", label: "Statistics", icon: "/statistics.svg" },
  { key: "clickstream", label: "Clickstream", icon: "/clickstream.svg" },
  { key: "settings", label: "Settings", icon: "/settings.svg" },
  ];


  const getChartData = () => { const map = {}; links.forEach((link) => { (link.clickHistory || []).forEach((click) => { const date = new Date(click.time).toLocaleDateString(); if (!map[date]) map[date] = 0; map[date]++; }); }); return Object.keys(map).map((date) => ({ date, clicks: map[date], })); };
  

  useEffect(() => {
    if (status === "loading") return;

    if (!session) {
      router.push("/login");
    }
  }, [session, status, router]);

  const fetchLinks = async () => {
      const res = await fetch("/api/user-links");
      const data = await res.json();

      if (data.success) {
        setLinks(data.links);
      }
    };

  useEffect(() => {
  if (!session) return;

  // initial load
  fetchLinks();

  // ✅ listen for new links
  const handler = () => {
    fetchLinks();
  };

  window.addEventListener("linkCreated", handler);

  return () => {
    window.removeEventListener("linkCreated", handler);
  };
}, [session]);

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
    <div className="text-white pt-3 md:pt-9 ">
      
      {/* Tabs */}
      <div className="flex gap-10 bg-[#1d243184] border-b border-[#144fe30e] px-6 items-end justify-center h-12 text-sm font-bold ">

        {tabs.map((tab) => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)} className={`pb-3 capitalize transition flex items-center gap-2 ${activeTab === tab.key? " text-white border-b-2 border-blue-500" : "text-white hover:text-gray-400"}`}>
            <img src={tab.icon} alt={tab.label} className="w-5 h-5 hidden md:block" />
            {tab.label}
          </button>
        ))}

      </div>

      {/* Content */}
      <div className="md:p-5">
        
        {activeTab === "history" && (
          <div className="rounded-lg overflow-hidden mx-5 md:mx-20 ">

            <div className="my-5 text-xl font-bold">
              <span>History</span>
              <span className="text-gray-400 text-md font-semibold mx-1">
                ({links.length})
              </span>
            </div>
            
            {/* Header */}
            <div className='hidden md:grid grid-cols-[2fr_3fr_1fr_1fr_1fr] gap-10 text-white bg-[#181E29] p-5 rounded-t-xl items-center'>

              <div className="col1">Short Link</div>
              <div className="col2">Original Link</div>
              {/* <div className="col3">QR Code</div> */}
              <div className="col4">Clicks</div>
              <div className="col5">Status</div>
              <div className="col6">Date</div>

            </div>

            {/* Scrollable rows */}
            <div className="max-h-100 overflow-y-auto no-scrollbar">
              {links.length === 0 ? (
                <p className="p-4 text-gray-400">No links yet</p>
              ) : (
                links.map((link,index) => (
                  <div key={link._id} className='flex flex-col md:grid grid-cols-[2fr_3fr_1fr_1fr_1fr] md:gap-10 text-[#C9CED6] bg-[#181e296f] md:p-5 my-1 items-center'>
                    <div className="flex items-center justify-between overflow-hidden">
                      <a className="text-blue-400 truncate flex-1" href={link.shorturl} target="_blank">
                        {process.env.NEXT_PUBLIC_HOST}/{link.shorturl}
                      </a>
                      <button className="shrink-0" onClick={() => handleCopy(`${process.env.NEXT_PUBLIC_HOST}/${link.shorturl}`, index)}>
                        <img src="copy.svg" alt="copy" className='bg-[#1C283F] p-2 rounded-full cursor-pointer '/> 
                      </button>
                    </div>

                    <p className="text-gray-400 truncate w-80 text-center md:w-full md:text-start">
                      {link.url}
                    </p>

                    <p className="">{link.clicks}</p>

                    <p className="text-green-400 hidden md:block">Active</p>

                    <p>{new Date(link.createdAt).toLocaleDateString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}


        {activeTab === "statistics" && (
  <div className="mx-10 md:mx-20 mt-5 text-white">

    <h2 className="text-xl font-bold mb-5">Statistics</h2>

    <div className="grid grid-cols-3 gap-5">

      <div className="bg-[#181E29] p-5 rounded-xl">
        <p className="text-gray-400">Total Links</p>
        <p className="text-2xl font-bold">{links.length}</p>
      </div>

      <div className="bg-[#181E29] p-5 rounded-xl">
        <p className="text-gray-400">Total Clicks</p>
        <p className="text-2xl font-bold">
          {links.reduce((acc, l) => acc + (l.clicks || 0), 0)}
        </p>
      </div>

      <div className="bg-[#181E29] p-5 rounded-xl">
        <p className="text-gray-400">Avg Clicks</p>
        <p className="text-2xl font-bold">
          {links.length
            ? (links.reduce((a, l) => a + (l.clicks || 0), 0) / links.length).toFixed(1)
            : 0}
        </p>
      </div>

    </div>

    <div className="bg-[#181E29] p-5 rounded-xl mt-5"> <ResponsiveContainer width="100%" height={300}> <LineChart data={getChartData()}> <XAxis dataKey="date" stroke="#aaa" /> <YAxis stroke="#aaa" /> <Tooltip /> <Line type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={2} /> </LineChart> </ResponsiveContainer> </div>

  </div>
)}




        {activeTab === "clickstream" && (
  <div className="mx-10 md:mx-20 mt-5 text-white">

    <h2 className="text-xl font-bold mb-5">Clickstream</h2>

    <div className="space-y-3">

      {links
        .flatMap(link =>
          (link.clickHistory || []).map(click => ({
            ...click,
            shorturl: link.shorturl
          }))
        )
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 50)
        .map((c, i) => (
          <div
            key={i}
            className="bg-[#181E29] p-3 rounded-lg flex justify-between"
          >
            <div className="flex flex-col">
              <span className="text-blue-400">{c.shorturl}</span>
              <span className="text-xs text-gray-500">
                {c.city}, {c.country}
              </span>
            </div>

            <div className="text-right">
              <p className="text-sm">{c.browser}</p>
              <p className="text-xs text-gray-400">
                {new Date(c.time).toLocaleString()}
              </p>
            </div>
          </div>
        ))
      }

      {links.every(l => !l.clickHistory?.length) && (
        <p className="text-gray-400">No click activity yet</p>
      )}

    </div>

  </div>
)}





        {activeTab === "settings" && (
  <div className="mx-10 md:mx-20 mt-5 text-white">

    <h2 className="text-xl font-bold mb-5">Settings</h2>

    <div className="bg-[#181E29] p-5 rounded-xl space-y-4">

      <div>
        <p className="text-gray-400">Account Email</p>
        <p>{session.user.email}</p>
      </div>

      <div>
        <p className="text-gray-400">Account Name</p>
        <p>{session.user.name}</p>
      </div>

      <button
        onClick={() => {
          localStorage.removeItem("guestLinks");
          toast.success("Local data cleared");
        }}
        className="mt-3 px-4 py-2 bg-red-500 rounded"
      >
        Clear Local Data
      </button>

    </div>

  </div>
)}



      </div>

    </div>
  );
}

