"use client";
import { useEffect, useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, formatEther, isAddress } from "viem";
import { Shell13, Brand } from "./shells";
import { DefiPanel } from "./DefiPanel";
const ADDR = (process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x0") as `0x${string}`;
const abi = [
  { name: "create", type: "function", stateMutability: "nonpayable", inputs: [{ name: "title", type: "string" }, { name: "goal", type: "uint256" }, { name: "durationDays", type: "uint256" }], outputs: [{ type: "uint256" }] },,  { name: "pledge", type: "function", stateMutability: "payable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },,  { name: "claim", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },,  { name: "refund", type: "function", stateMutability: "nonpayable", inputs: [{ name: "id", type: "uint256" }], outputs: [] },,  { name: "get", type: "function", stateMutability: "view", inputs: [{ name: "id", type: "uint256" }], outputs: [{ type: "tuple", components: [{ name: "creator", type: "address" }, { name: "title", type: "string" }, { name: "goal", type: "uint256" }, { name: "deadline", type: "uint256" }, { name: "raised", type: "uint256" }, { name: "claimed", type: "bool" }] }] },,  { name: "total", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
] as const;
const cut = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`;
const usd = (w?: bigint) => w === undefined ? "0.00" : Number(formatEther(w)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const brand: Brand = { name: "Arc Presale", sub: "Raise together", emoji: "🎟️", color: "blue", font: 'Georgia, "Times New Roman", serif', shape: "rounded-2xl", hero: "Back big ideas", herosub: "Swap and earn in the same app." };
function Row({ id, me, busy, write }: { id: bigint; me?: string; busy: boolean; write: (fn: string, args: any[], v?: bigint) => void }) {
  const { data: it } = useReadContract({ address: ADDR, abi, functionName: "get", args: [id] });
  const [amt, setAmt] = useState("");
  if (!it) return null;
  const done = it.claimed;
  return (
    <div className="bg-[var(--card)] border border-[color:var(--cardb)] rounded-[var(--rad)] p-4 space-y-2 hover:border-blue-500/40 transition-colors">
      <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-2xl bg-blue-500/15 grid place-items-center text-lg shrink-0">🎟️</div>
        <div className="flex-1 min-w-0"><div className="font-bold text-[color:var(--txt)]">${usd(it.raised)}</div><div className="text-[11px] text-[color:var(--mut)] truncate">{it.title || `#${id}`}</div></div>
        <span className="text-[11px] bg-[var(--ipt)] px-2 py-1 rounded-full shrink-0">{done ? "Done ✓" : "Open"}</span></div>
      {!done && <div className="flex flex-wrap items-center gap-2"><div className="flex gap-2 pt-1"><div className="relative flex-1"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--mut)] text-xs">$</span><input value={amt} onChange={e=>setAmt(e.target.value)} type="number" placeholder="0.00" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] pl-6 pr-2 py-1.5 text-xs focus:outline-none" /></div><button onClick={()=>write("pledge",[id],parseEther(amt||"0"))} disabled={busy||!(Number(amt)>0)} className="px-3 py-1.5 bg-blue-500 text-white font-bold rounded-lg hover:opacity-90 disabled:opacity-40 text-xs">{busy?"…":"Pledge"}</button></div><button onClick={()=>write("claim",[id])} disabled={busy} className="px-2.5 py-1.5 bg-[var(--btn2)] text-[color:var(--txt)] rounded-lg hover:bg-gray-600 disabled:opacity-40 text-xs">{busy?"…":"Claim"}</button><button onClick={()=>write("refund",[id])} disabled={busy} className="px-2.5 py-1.5 bg-[var(--btn2)] text-[color:var(--txt)] rounded-lg hover:bg-gray-600 disabled:opacity-40 text-xs">{busy?"…":"Refund"}</button></div>}
    </div>
  );
}
export default function App() {
  const { address, isConnected } = useAccount();
  const [tab, setTab] = useState("home");
  const [f, setF] = useState<any>({title:"",goal:"",dur:""});
  const { data: count } = useReadContract({ address: ADDR, abi, functionName: "total" });
  const { writeContract, data: tx, isPending, reset } = useWriteContract();
  const { isSuccess, isLoading: cfm } = useWaitForTransactionReceipt({ hash: tx, query: { enabled: !!tx } });
  useEffect(() => { if (isSuccess) { reset(); setF({title:"",goal:"",dur:""}); } }, [isSuccess]); // eslint-disable-line
  const busy = isPending || cfm;
  const n = count !== undefined ? Number(count) : 0;
  const write = (fn: string, args: any[], v?: bigint) => writeContract({ address: ADDR, abi, functionName: fn as any, args, value: v });
  return (<Shell13 brand={brand} tabs={[["home", "Raises"], ["swap", "Exchange"], ["pool", "Liquidity"]]} tab={tab} setTab={setTab}>
    {tab === "home" && <div className="space-y-4">
      <div className="bg-[var(--card)] border border-[color:var(--cardb)] rounded-[var(--rad)] p-6 space-y-3">
        <input value={f.title} onChange={e=>setF(v=>({...v,title:e.target.value}))} placeholder="Campaign title" type="text" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500" />
        <input value={f.goal} onChange={e=>setF(v=>({...v,goal:e.target.value}))} placeholder="Goal" type="number" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500" />
        <input value={f.dur} onChange={e=>setF(v=>({...v,dur:e.target.value}))} placeholder="Days" type="number" className="w-full bg-[var(--ipt)] border border-[color:var(--iptb)] rounded-[var(--rad)] px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500" />
        
        <button onClick={() => write("create", [f.title, parseEther(f.goal||"0"), BigInt(f.dur||"0")])} disabled={!isConnected || busy || (false)} className="w-full py-3 font-bold rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:opacity-90 disabled:opacity-40">{busy ? "…" : "Launch raise 🎟️"}</button>
      </div>
      {n > 0 ? <div className="space-y-3">{Array.from({ length: n }, (_, i) => BigInt(n - 1 - i)).map(id => <Row key={id.toString()} id={id} me={address} busy={busy} write={write} />)}</div> : <div className="text-center text-sm text-[color:var(--mut)] py-8">Nothing yet 🎟️</div>}
    </div>}
    {tab === "swap" && <DefiPanel color="blue" show={["swap"]} bar note="Trade & earn from one contract · x·y=k · Arc testnet." />}
    {tab === "pool" && <DefiPanel color="blue" show={["pool"]} bar note="Trade & earn from one contract · x·y=k · Arc testnet." />}
  </Shell13>);
}