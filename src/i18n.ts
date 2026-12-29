export type Language = "fa" | "en";

const messages = {
  fa: {
    shop: "فروشگاه",
    builder: "اسمبل سیستم",
    cart: "سبد خرید",
    account: "حساب کاربری",
    admin: "مدیریت",
    light: "روشن",
    dark: "تیره",
    language: "زبان",
    brand: "قطعه‌چین",
    heroTitle: "سیستم رویایی‌ات را خودت بساز",
    heroText:
      "قطعه‌ها را انتخاب کن؛ سازگاری‌شان را بررسی کن و سیستم دلخواهت را بساز.",
    startBuild: "شروع اسمبل",
    search: "جست‌وجوی قطعه یا مدل",
    allCategories: "همه دسته‌ها",
    allPrices: "مرتب‌سازی پیش‌فرض",
    lowPrice: "ارزان‌ترین",
    highPrice: "گران‌ترین",
    addCart: "افزودن به سبد",
    addedCart: "به سبد خرید اضافه شد.",
    notFound: "قطعه‌ای پیدا نشد. عبارت دیگری را امتحان کن.",
    choose: "انتخاب کن",
    yourBuild: "سیستم انتخابی شما",
    partsOf: "قطعه از ۷",
    suggestedWatt: "توان پیشنهادی پاور",
    clear: "پاک کردن انتخاب‌ها",
    addBuild: "افزودن سیستم به سبد",
    buildAdded: "سیستم به سبد اضافه شد",
    compatible: "قطعات انتخاب‌شده با بررسی‌های فعلی سازگارند.",
    emptyCart: "سبد خرید خالی است. از فروشگاه قطعه اضافه کن.",
    total: "جمع کل",
    checkout: "ثبت سفارش آزمایشی",
    processing: "در حال ثبت...",
    login: "ورود به حساب",
    register: "ساخت حساب",
    username: "نام کاربری",
    email: "ایمیل",
    password: "رمز عبور",
    forgot: "رمز عبور را فراموش کرده‌اید؟",
    noAccount: "حساب کاربری ندارم",
    hasAccount: "قبلاً حساب ساخته‌ام",
    logout: "خروج از حساب",
    welcome: "خوش آمدید",
    memberSince: "عضویت از",
    dashboard: "نمای کلی",
    orders: "سفارش‌های من",
    wallet: "کیف پول آزمایشی",
    profile: "اطلاعات حساب",
    security: "امنیت حساب",
    orderCount: "تعداد سفارش‌ها",
    balance: "اعتبار آزمایشی",
    recentOrders: "آخرین سفارش‌ها",
    noOrders: "هنوز سفارشی ثبت نکرده‌اید.",
    orderDate: "تاریخ",
    orderItems: "اقلام سفارش",
    orderStatus: "وضعیت",
    completed: "ثبت‌شده (آزمایشی)",
    walletNotice:
      "این اعتبار صرفاً برای آزمایش فرایند ثبت سفارش است و ارزش پولی واقعی ندارد.",
    walletHistory: "گردش اعتبار",
    openingBalance: "اعتبار اولیه آزمایشی",
    orderPayment: "کسر اعتبار بابت سفارش",
    displayName: "نام نمایشی",
    save: "ذخیره تغییرات",
    saved: "اطلاعات حساب به‌روزرسانی شد.",
    profileHelp: "این نام در بخش خوش‌آمدگویی حساب شما نمایش داده می‌شود.",
    adminTitle: "مدیریت محصولات و سفارش‌ها",
    savePrice: "قیمت ذخیره شد.",
    saveStock: "موجودی ذخیره شد.",
    prices: "قیمت قطعات (تومان)",
    stock: "موجودی انبار",
    users: "تعداد کاربران",
    forgotTitle: "بازیابی رمز عبور",
    sendCode: "ارسال کد",
    verify: "تأیید و تغییر رمز",
    back: "بازگشت",
    code: "کد ۶ رقمی",
    newPassword: "رمز عبور جدید",
    categories: {
      cpu: "پردازنده",
      motherboard: "مادربرد",
      ram: "حافظه رم",
      gpu: "کارت گرافیک",
      cooler: "خنک‌کننده",
      psu: "منبع تغذیه",
      case: "کیس",
    },
    cartCount: "سبد خرید",
    orderSuccess: "سفارش آزمایشی شما با موفقیت ثبت شد.",
    loginRequired: "برای ثبت سفارش ابتدا وارد حساب کاربری شوید.",
  },
  en: {
    shop: "Shop",
    builder: "PC Builder",
    cart: "Cart",
    account: "My Account",
    admin: "Admin",
    light: "Light",
    dark: "Dark",
    language: "Language",
    brand: "Ghatchechin",
    heroTitle: "Build your dream PC",
    heroText:
      "Choose your components, review compatibility, and create your ideal setup.",
    startBuild: "Start building",
    search: "Search components or models",
    allCategories: "All categories",
    allPrices: "Default sorting",
    lowPrice: "Price: low to high",
    highPrice: "Price: high to low",
    addCart: "Add to cart",
    addedCart: "Added to your cart.",
    notFound: "No components found. Try another search.",
    choose: "Choose a component",
    yourBuild: "Your configuration",
    partsOf: "of 7 components",
    suggestedWatt: "Recommended PSU capacity",
    clear: "Clear selection",
    addBuild: "Add build to cart",
    buildAdded: "Build added to cart",
    compatible:
      "The selected components pass the current compatibility checks.",
    emptyCart: "Your cart is empty. Add components from the shop.",
    total: "Total",
    checkout: "Place demo order",
    processing: "Processing...",
    login: "Sign in",
    register: "Create account",
    username: "Username",
    email: "Email",
    password: "Password",
    forgot: "Forgot password?",
    noAccount: "Create an account",
    hasAccount: "I already have an account",
    logout: "Sign out",
    welcome: "Welcome",
    memberSince: "Member since",
    dashboard: "Overview",
    orders: "My orders",
    wallet: "Demo wallet",
    profile: "Profile information",
    security: "Account security",
    orderCount: "Orders",
    balance: "Demo credit",
    recentOrders: "Recent orders",
    noOrders: "You have not placed any orders yet.",
    orderDate: "Date",
    orderItems: "Order items",
    orderStatus: "Status",
    completed: "Placed (demo)",
    walletNotice:
      "This credit is for testing the checkout flow only and has no real monetary value.",
    walletHistory: "Credit history",
    openingBalance: "Initial demo credit",
    orderPayment: "Credit used for order",
    displayName: "Display name",
    save: "Save changes",
    saved: "Your profile has been updated.",
    profileHelp: "This name appears in your account welcome message.",
    adminTitle: "Product and order management",
    savePrice: "Price saved.",
    saveStock: "Stock saved.",
    prices: "Component prices (Toman)",
    stock: "Inventory",
    users: "Users",
    forgotTitle: "Password recovery",
    sendCode: "Send code",
    verify: "Verify and reset password",
    back: "Back",
    code: "6-digit code",
    newPassword: "New password",
    categories: {
      cpu: "CPU",
      motherboard: "Motherboard",
      ram: "Memory",
      gpu: "Graphics card",
      cooler: "CPU cooler",
      psu: "Power supply",
      case: "PC case",
    },
    cartCount: "Cart",
    orderSuccess: "Your demo order was placed successfully.",
    loginRequired: "Please sign in before placing an order.",
  },
} as const;

export type MessageKey = keyof typeof messages.fa;
export function t(lang: Language, key: MessageKey): string {
  return messages[lang][key] as string;
}
export function categoryLabel(
  lang: Language,
  key: keyof typeof messages.fa.categories
): string {
  return messages[lang].categories[key];
}

export function money(lang: Language, amount: number): string {
  const value = new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US").format(
    amount
  );
  return `${value} ${lang === "fa" ? "تومان" : "Toman"}`;
}

export function compatibilityText(lang: Language, text: string): string {
  if (lang === "fa") return text;
  const exact: Record<string, string> = {
    "خنک‌کننده روی این سوکت نصب نمی‌شود.":
      "The selected cooler does not support this CPU socket.",
    "خنک‌کننده برای حرارت این پردازنده ضعیف است.":
      "The selected cooler may be insufficient for this CPU thermal output.",
    "کارت گرافیک بلندتر از فضای کیس است.":
      "The graphics card is longer than the case clearance.",
    "ارتفاع خنک‌کننده از فضای کیس بیشتر است.":
      "The CPU cooler exceeds the case height clearance.",
  };
  if (exact[text]) return exact[text];
  let match = text.match(
    /^سوکت پردازنده \((.+)\) با مادربرد \((.+)\) یکی نیست\.$/
  );
  if (match)
    return `CPU socket (${match[1]}) does not match the motherboard socket (${match[2]}).`;
  match = text.match(/^مادربرد رم (.+) می‌خواهد ولی رم انتخابی (.+) است\.$/);
  if (match)
    return `The motherboard requires ${match[1]} memory, but ${match[2]} was selected.`;
  match = text.match(/^مادربرد (.+) در این کیس جا نمی‌شود\.$/);
  if (match) return `The ${match[1]} motherboard does not fit in this case.`;
  match = text.match(/^پاور کم است؛ حداقل (.+) وات لازم است\.$/);
  if (match)
    return `The PSU is undersized; at least ${match[1]} W is estimated to be required.`;
  return text;
}
