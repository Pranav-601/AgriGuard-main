"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircle, ImageIcon, Mic, Settings, LogOut, Leaf, MapPin, Cloud, Award } from "lucide-react"
import Image from "next/image"

export default function AppNavbar() {
  const pathname = usePathname()

  const navItems = [
    { label: "Chat", href: "/chatbot", icon: MessageCircle },
    { label: "Image", href: "/image", icon: ImageIcon },
    { label: "Voice", href: "/voice", icon: Mic },
    { label: "Crop", href: "/crop-recommendation", icon: MapPin },
    { label: "Weather", href: "/weather", icon: Cloud },
    { label: "Schemes", href: "/schemes", icon: Award },
  ]

  return (
    <nav className="border-b border-border bg-black/60 backdrop-blur-md sticky top-0 z-40 w-full">
      <div className="h-[1px] bg-gradient-to-r from-transparent via-accent to-transparent"></div>

      <div className="flex items-center justify-between px-4 py-4 md:px-8 w-full">
        <div className="flex items-center gap-3">
          {/* <div className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg shadow-accent/20"> */}
            <Image src="/logo.png" width={35} height={35} alt="logo" className="rounded-full"/>
          {/* </div> */}
          <h1 className="text-lg font-bold bg-gradient-to-r from-accent to-green-400 bg-clip-text text-transparent">
            AgriGuard
          </h1>
        </div>

        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const IconComponent = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 flex items-center gap-2 ${
                  pathname === item.href
                    ? "bg-accent/20 text-accent border border-accent/40 shadow-lg shadow-accent/15"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/10 hover:border hover:border-accent/20"
                }`}
              >
                <IconComponent className="w-4 h-4" />
                {item.label}
              </Link>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <button className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2 hover:bg-accent/10 rounded-lg">
            <Settings className="w-4 h-4" />
            <span className="hidden md:inline">Settings</span>
          </button>
          <button className="px-4 py-2 text-sm font-medium text-foreground bg-gradient-to-r from-primary to-accent hover:shadow-lg hover:shadow-accent/20 rounded-lg transition-all flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
