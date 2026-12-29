export const CATEGORIES = {
  cpu: "پردازنده",
  motherboard: "مادربرد",
  ram: "رم",
  gpu: "کارت گرافیک",
  cooler: "خنک‌کننده",
  psu: "پاور",
  case: "کیس",
} as const;

export type Category = keyof typeof CATEGORIES;
export type Socket = "AM5" | "LGA1700";
export type Ram = "DDR4" | "DDR5";
export type Form = "ATX" | "mATX";

interface Base {
  id: string;
  name: string;
  price: number;
} // قیمت به تومان

export type Part = Base &
  (
    | { category: "cpu"; socket: Socket; watt: number }
    | { category: "motherboard"; socket: Socket; ram: Ram; form: Form }
    | { category: "ram"; ram: Ram }
    | { category: "gpu"; watt: number; length: number }
    | { category: "cooler"; sockets: Socket[]; height: number; maxWatt: number }
    | { category: "psu"; capacity: number }
    | { category: "case"; forms: Form[]; maxGpu: number; maxCooler: number }
  );

export type Build = { [C in Category]?: Extract<Part, { category: C }> };
export type Selection = Partial<Record<Category, string>>;
export type Cart = Record<string, number>;
