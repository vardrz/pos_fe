import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, Users, FileBarChart, LogOut, CreditCard, ChevronDown } from 'lucide-react';
import useAuthStore from '../stores/authStore';
import clsx from 'clsx';
import { useState } from 'react';

const topNav = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Kasir (POS)', path: '/pos', icon: ShoppingCart },
    { label: 'Laporan', path: '/reports', icon: FileBarChart },
];

const masterData = [
    { label: 'Produk', path: '/products', icon: Package },
    { label: 'Pelanggan', path: '/customers', icon: Users },
    { label: 'Metode Pembayaran', path: '/payment-methods', icon: CreditCard },
];

export default function Sidebar() {
    const logout = useAuthStore((state) => state.logout);
    const [openMaster, setOpenMaster] = useState(true);

    return (
        <div className="flex flex-col h-full bg-slate-900 text-white">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    POS System
                </h1>
                <p className="text-slate-400 text-sm mt-1">Cashier Application</p>
            </div>

            <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
                {topNav.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => clsx(
                            "flex items-center px-4 py-3 rounded-xl transition-all duration-200 group",
                            isActive
                                ? "bg-blue-600 shadow-lg text-white"
                                : "text-slate-300 hover:bg-slate-800 hover:text-white"
                        )}
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}

                <div className="mt-4">
                    <button
                        onClick={() => setOpenMaster(!openMaster)}
                        className="w-full flex items-center justify-between px-4 py-3 rounded-xl text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
                    >
                        <span className="font-semibold">Master Data</span>
                        <ChevronDown className={clsx("w-4 h-4 transition-transform", openMaster ? "rotate-180" : "rotate-0")} />
                    </button>
                    {openMaster && (
                        <div className="mt-2 space-y-2 pl-2">
                            {masterData.map((item) => (
                                <NavLink
                                    key={item.path}
                                    to={item.path}
                                    className={({ isActive }) => clsx(
                                        "flex items-center px-4 py-3 rounded-xl transition-all duration-200 group",
                                        isActive
                                            ? "bg-blue-600 shadow-lg text-white"
                                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                                    )}
                                >
                                    <item.icon className="w-5 h-5 mr-3" />
                                    <span className="font-medium">{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    )}
                </div>
            </nav>

            <div className="p-4 border-t border-slate-800">
                <button
                    onClick={logout}
                    className="flex items-center w-full px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </div>
    );
}
