import * as React from "react";
import {
  Boxes,
  Package,
  Droplet,
  HeartPulse,
  LifeBuoy,
  Zap,
  Home,
  Truck,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  MapPin,
  ArrowUpRight,
  TrendingDown,
  Warehouse,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/stores/toastStore";

interface InventoryItem {
  id: string;
  name: string;
  category: "Food & Water" | "Medical Supplies" | "Rescue Equipment" | "Shelter & Living";
  stockCount: number;
  unit: string;
  hubLocation: string;
  state: string;
  status: "ADEQUATE" | "LOW_STOCK" | "CRITICAL";
  consumptionRate: string;
  lastUpdated: string;
}

const INVENTORY_DATA: InventoryItem[] = [
  {
    id: "inv-1",
    name: "Ready-to-Eat Emergency Food Ration Packs",
    category: "Food & Water",
    stockCount: 45000,
    unit: "Packs",
    hubLocation: "Bhubaneswar Central Depot",
    state: "Odisha",
    status: "ADEQUATE",
    consumptionRate: "1,200 / day",
    lastUpdated: "10 mins ago",
  },
  {
    id: "inv-2",
    name: "Chlorine Water Purification Drops (500ml)",
    category: "Food & Water",
    stockCount: 18500,
    unit: "Bottles",
    hubLocation: "Cuttack Regional Warehouse",
    state: "Odisha",
    status: "ADEQUATE",
    consumptionRate: "450 / day",
    lastUpdated: "25 mins ago",
  },
  {
    id: "inv-3",
    name: "Mobile RO Water Purification Units (10,000L/hr)",
    category: "Food & Water",
    stockCount: 14,
    unit: "Truck Units",
    hubLocation: "Puri Coastal Hub",
    state: "Odisha",
    status: "LOW_STOCK",
    consumptionRate: "Active Deployment",
    lastUpdated: "1 hour ago",
  },
  {
    id: "inv-4",
    name: "Trauma & Hemorrhage Control Kits (Level 3)",
    category: "Medical Supplies",
    stockCount: 3200,
    unit: "Kits",
    hubLocation: "AIIMS Logistics Cell, Bhubaneswar",
    state: "Odisha",
    status: "ADEQUATE",
    consumptionRate: "180 / day",
    lastUpdated: "15 mins ago",
  },
  {
    id: "inv-5",
    name: "Anti-Venom & Water-Borne Disease IV Solutions",
    category: "Medical Supplies",
    stockCount: 850,
    unit: "Vials",
    hubLocation: "Balasore District Medical Store",
    state: "Odisha",
    status: "LOW_STOCK",
    consumptionRate: "90 / day",
    lastUpdated: "40 mins ago",
  },
  {
    id: "inv-6",
    name: "Inflatable Motorized Rescue Boats (NDRF Spec)",
    category: "Rescue Equipment",
    stockCount: 48,
    unit: "Boats",
    hubLocation: "Mundali NDRF 3rd Bn Base",
    state: "Odisha",
    status: "ADEQUATE",
    consumptionRate: "Standby / Deployed",
    lastUpdated: "5 mins ago",
  },
  {
    id: "inv-7",
    name: "Heavy-Duty Submersible Dewatering Pumps (50HP)",
    category: "Rescue Equipment",
    stockCount: 22,
    unit: "Pumps",
    hubLocation: "Jajpur Flood Depot",
    state: "Odisha",
    status: "CRITICAL",
    consumptionRate: "High Demand",
    lastUpdated: "2 hours ago",
  },
  {
    id: "inv-8",
    name: "All-Weather Emergency Shelter Tents (10-Person)",
    category: "Shelter & Living",
    stockCount: 6500,
    unit: "Tents",
    hubLocation: "Ganjam Cyclone Hub",
    state: "Odisha",
    status: "ADEQUATE",
    consumptionRate: "200 / day",
    lastUpdated: "30 mins ago",
  },
  {
    id: "inv-9",
    name: "Diesel Gensets with Telescopic Mast Lights (15kVA)",
    category: "Shelter & Living",
    stockCount: 35,
    unit: "Gensets",
    hubLocation: "Bhadrak Relief Base",
    state: "Odisha",
    status: "LOW_STOCK",
    consumptionRate: "12 in transit",
    lastUpdated: "45 mins ago",
  },
];

export default function ReliefInventoryPage() {
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [searchQuery, setSearchQuery] = React.useState("");

  const categories = ["All", "Food & Water", "Medical Supplies", "Rescue Equipment", "Shelter & Living"];

  const filteredItems = INVENTORY_DATA.filter((item) => {
    const matchesCat = selectedCategory === "All" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.hubLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.state.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const criticalItemsCount = INVENTORY_DATA.filter((item) => item.status === "CRITICAL").length;
  const lowStockCount = INVENTORY_DATA.filter((item) => item.status === "LOW_STOCK").length;

  const handleRequestDispatch = (itemName: string) => {
    toast.success(`Dispatch request logged for: ${itemName}. NDMA logistics pipeline notified.`);
  };

  return (
    <div
      className="rakshak-page3-container space-y-6 pb-12 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-xl text-black">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-md">
              <Boxes className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-black font-serif">
                Disaster Relief Resource & Stockpile Inventory
              </h1>
              <p className="text-xs sm:text-sm font-extrabold text-black/85 mt-0.5">
                National Logistics Ingestion • Real-Time Warehouse Stock & Dispatch Grid
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={() => toast.info("Relief Stockpile synchronization requested.")}
            className="bg-black hover:bg-black/90 text-[#E8C89A] font-black rounded-xl shadow-md cursor-pointer border border-black/40"
          >
            <Truck className="h-3.5 w-3.5 mr-1.5" />
            Request Mobilization
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="liquid-glass rounded-2xl p-4 text-center border border-black/20 shadow-md">
          <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Total Monitored SKU</p>
          <p className="text-xl sm:text-2xl font-black text-black mt-1 font-mono">{INVENTORY_DATA.length} Assets</p>
          <p className="text-[10px] font-bold text-black/60 mt-0.5">Across 8 Regional Hubs</p>
        </div>

        <div className="liquid-glass rounded-2xl p-4 text-center border border-black/20 shadow-md">
          <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Readiness Status</p>
          <p className="text-xl sm:text-2xl font-black text-emerald-800 mt-1 font-mono">94.2%</p>
          <p className="text-[10px] font-bold text-emerald-900 mt-0.5">Standard Operational Capacity</p>
        </div>

        <div className="liquid-glass rounded-2xl p-4 text-center border border-black/20 shadow-md">
          <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Low Stock Warnings</p>
          <p className="text-xl sm:text-2xl font-black text-amber-800 mt-1 font-mono">{lowStockCount} SKUs</p>
          <p className="text-[10px] font-bold text-black/60 mt-0.5">Replenishment en-route</p>
        </div>

        <div className="liquid-glass rounded-2xl p-4 text-center border border-black/20 shadow-md">
          <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Critical Stockouts</p>
          <p className="text-xl sm:text-2xl font-black text-red-700 mt-1 font-mono">{criticalItemsCount} SKU</p>
          <p className="text-[10px] font-bold text-red-800 mt-0.5">Immediate refill required</p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 liquid-glass p-3.5 rounded-2xl border border-black/20 shadow-md">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? "bg-black text-[#E8C89A] shadow-md border border-black"
                  : "bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-black hover:border-black/40 border border-black/20"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative min-w-[240px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-black/60" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search items, hubs, regions..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-black/25 bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-xs font-bold text-black placeholder:text-black/50 focus:outline-none focus:border-black shadow-inner"
          />
        </div>
      </div>

      {/* Inventory List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-lg flex flex-col justify-between hover:scale-[1.01] transition-transform duration-200"
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-2">
                <span className="rounded-full bg-black/10 border border-black/20 px-2.5 py-0.5 text-[10px] font-black text-black">
                  {item.category}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                    item.status === "ADEQUATE"
                      ? "bg-emerald-800 text-white"
                      : item.status === "LOW_STOCK"
                      ? "bg-amber-700 text-white"
                      : "bg-red-700 text-white"
                  }`}
                >
                  {item.status === "ADEQUATE" ? "Adequate" : item.status === "LOW_STOCK" ? "Low Stock" : "Critical"}
                </span>
              </div>
              <h3 className="text-sm font-black text-black mt-2 line-clamp-1 font-serif">
                {item.name}
              </h3>
            </div>

            <div className="space-y-3 text-xs pt-3">
              <div className="grid grid-cols-2 gap-2 bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-2.5 rounded-2xl border border-black/20 shadow-inner">
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-black/70">Available Stock</p>
                  <p className="text-base font-black text-black mt-0.5 font-mono">
                    {item.stockCount.toLocaleString()} <span className="text-[11px] font-bold text-black/80">{item.unit}</span>
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase text-black/70">Consumption Rate</p>
                  <p className="text-xs font-black text-black mt-1 font-mono">{item.consumptionRate}</p>
                </div>
              </div>

              <div className="space-y-1 text-[11px] text-black/80 font-bold">
                <p className="flex items-center gap-1.5 truncate">
                  <Warehouse className="h-3.5 w-3.5 text-black/60 shrink-0" />
                  {item.hubLocation}
                </p>
                <p className="text-[10px] text-black/60">
                  Updated: {item.lastUpdated}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleRequestDispatch(item.name)}
                className="w-full py-2 px-3 text-xs font-black rounded-xl border border-black/30 bg-black text-[#E8C89A] hover:bg-black/90 shadow-md cursor-pointer transition-colors"
              >
                Log Dispatch / Reorder
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
