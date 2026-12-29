import {
  Sparkles,
  Leaf,
  Droplets,
  Hand,
  Flower2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type HomeCategory = {
  slug: string;
  title: string;
  image: string;
  icon: LucideIcon;
  x: string;
  y: string;
  h: string;
};

export const homeCategories: HomeCategory[] = [
  {
    slug: "skin-face",
    title: "پوست و صورت",
    image: "/shelf/skin-face.png",
    icon: Sparkles,
    x: "43.8%",
    y: "21%",
    h: "29.1%",
  },
  {
    slug: "hair",
    title: "مراقبت مو",
    image: "/shelf/hair.png",
    icon: Leaf,
    x: "61.4%",
    y: "21%",
    h: "29.1%",
  },
  {
    slug: "body",
    title: "مراقبت بدن",
    image: "/shelf/body.png",
    icon: Droplets,
    x: "79%",
    y: "21%",
    h: "29.1%",
  },
  {
    slug: "hands-feet",
    title: "دست و پا",
    image: "/shelf/hands-feet.png",
    icon: Hand,
    x: "43.8%",
    y: "51.9%",
    h: "25.3%",
  },
  {
    slug: "makeup",
    title: "آرایشی",
    image: "/shelf/makeup.png",
    icon: Flower2,
    x: "61.4%",
    y: "51.9%",
    h: "25.3%",
  },
  {
    slug: "hygiene",
    title: "بهداشتی",
    image: "/shelf/hygiene.png",
    icon: ShieldCheck,
    x: "79%",
    y: "51.9%",
    h: "25.3%",
  },
];
