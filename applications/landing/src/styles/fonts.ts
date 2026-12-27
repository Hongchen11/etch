import { Azeret_Mono, Gabarito, IM_Fell_DW_Pica, Inter } from "next/font/google";

export const DISPLAY_FONT = IM_Fell_DW_Pica({ subsets: ["latin"], weight: "400", variable: "--font-fell" });

export const WORDMARK_FONT = Gabarito({ subsets: ["latin"], weight: ["600"], variable: "--font-gabarito", preload: false });

export const SANS_FONT = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const MONO_FONT = Azeret_Mono({ subsets: ["latin"], weight: ["400"], variable: "--font-azeret", preload: false });
