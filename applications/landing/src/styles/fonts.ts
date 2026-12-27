import { Azeret_Mono, Gabarito, Inter } from "next/font/google";

export const DISPLAY_FONT = Gabarito({ subsets: ["latin"], weight: ["600"], variable: "--font-gabarito" });

export const SANS_FONT = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const MONO_FONT = Azeret_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-azeret" });
