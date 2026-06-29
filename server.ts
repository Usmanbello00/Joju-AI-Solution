import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to file-based JSON database
const DB_DIR = path.join(__dirname, "data");
const DB_PATH = path.join(DB_DIR, "db.json");

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

// Initial/Seed Data helper
function getSeedData() {
  const products = [
    {
      id: "prod-chicken",
      name: "Local Broiler Chicken",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 4500,
      costPerUnit: 3700,
      stockQuantity: 250,
      minStockLevel: 50,
      description: "Organic hand-dressed broiler chicken cuts"
    },
    {
      id: "prod-turkey",
      name: "Premium Imported Turkey",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 5200,
      costPerUnit: 4200,
      stockQuantity: 180,
      minStockLevel: 40,
      description: "Export grade frozen turkey wings and gizzards"
    },
    {
      id: "prod-titus",
      name: "Titus Fish (Mackerel)",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 3800,
      costPerUnit: 3100,
      stockQuantity: 150,
      minStockLevel: 30,
      description: "Sea-fresh iced high-fat mackerel (Titus)"
    },
    {
      id: "prod-panda",
      name: "Panda Fish (Fillet)",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 3200,
      costPerUnit: 2650,
      stockQuantity: 120,
      minStockLevel: 25,
      description: "Premium skinless white fish sections"
    },
    {
      id: "prod-kite",
      name: "Kite Fish",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 3400,
      costPerUnit: 2800,
      stockQuantity: 100,
      minStockLevel: 25,
      description: "Tasty frozen kite fish units"
    },
    {
      id: "prod-croaker",
      name: "Gold Croaker Fish",
      category: "frozen_foods",
      unit: "kg",
      pricePerUnit: 4800,
      costPerUnit: 4000,
      stockQuantity: 90,
      minStockLevel: 20,
      description: "Wild-caught golden croaker fish"
    },
    {
      id: "prod-coke",
      name: "Coca-Cola (Pet)",
      category: "soft_drinks",
      unit: "pcs",
      pricePerUnit: 400,
      costPerUnit: 320,
      stockQuantity: 500,
      minStockLevel: 100,
      description: "Refreshed 35cl Coca-Cola bottles"
    },
    {
      id: "prod-fanta",
      name: "Fanta Orange (Pet)",
      category: "soft_drinks",
      unit: "pcs",
      pricePerUnit: 400,
      costPerUnit: 320,
      stockQuantity: 450,
      minStockLevel: 100,
      description: "Tangy carbonated orange drink"
    },
    {
      id: "prod-pepsi",
      name: "Pepsi Cola",
      category: "soft_drinks",
      unit: "pcs",
      pricePerUnit: 400,
      costPerUnit: 320,
      stockQuantity: 400,
      minStockLevel: 100,
      description: "Ice cold Pepsi Cola pet bottles"
    },
    {
      id: "prod-malt",
      name: "Maltina Can",
      category: "soft_drinks",
      unit: "pcs",
      pricePerUnit: 600,
      costPerUnit: 500,
      stockQuantity: 300,
      minStockLevel: 75,
      description: "Premium rich malt energy beverage"
    },
    {
      id: "prod-water",
      name: "C-Way Table Water",
      category: "soft_drinks",
      unit: "pcs",
      pricePerUnit: 200,
      costPerUnit: 140,
      stockQuantity: 600,
      minStockLevel: 120,
      description: "75cl pure bottle table spring water"
    },
    {
      id: "prod-sachet",
      name: "Pure Sachet Water (Bag)",
      category: "soft_drinks",
      unit: "bag",
      pricePerUnit: 400,
      costPerUnit: 250,
      stockQuantity: 350,
      minStockLevel: 50,
      description: "Standard bundles of 20 purified water sachets"
    },
  ];

  const customers = [
    {
      id: "cust-1",
      name: "Amina Bello",
      phone: "+234 803 123 4567",
      email: "amina.b@gmail.com",
      loyaltyPoints: 450,
      createdAt: "2026-01-10T12:00:00Z",
      notes: "Wholesaler client, purchases chicken on weekly basis",
      purchaseCount: 15,
      totalSpent: 220000
    },
    {
      id: "cust-2",
      name: "Dr. John Okoro",
      phone: "+234 812 987 6543",
      email: "okorojohn@yahoo.com",
      loyaltyPoints: 120,
      createdAt: "2026-02-14T09:30:00Z",
      notes: "Enjoys Titus Fish & Malt drinks for his family clinic events",
      purchaseCount: 4,
      totalSpent: 54000
    },
    {
      id: "cust-3",
      name: "Chioma Nwachukwu",
      phone: "+234 905 555 1122",
      email: "chi.nwachukwu@outlook.com",
      loyaltyPoints: 850,
      createdAt: "2025-11-05T14:20:00Z",
      notes: "Supermarket supplier, monthly bulk order of turkey and sachet bags",
      purchaseCount: 22,
      totalSpent: 420000
    },
    {
      id: "cust-4",
      name: "Abba Yusuf",
      phone: "+234 708 333 4455",
      email: "abba_yusuf@gmail.com",
      loyaltyPoints: 40,
      createdAt: "2026-04-18T16:45:00Z",
      notes: "Walk-in client purchasing soft drinks and small fish bags",
      purchaseCount: 2,
      totalSpent: 18000
    }
  ];

  // Seed standard historic sales split over 2026 and 2025
  const sales = [
    {
      id: "sale-1",
      receiptNo: "REC-2026-001",
      customerId: "cust-1",
      customerName: "Amina Bello",
      items: [
        { productId: "prod-chicken", name: "Local Broiler Chicken", quantity: 20, pricePerUnit: 4500, totalPrice: 90000 },
        { productId: "prod-malt", name: "Maltina Can", quantity: 24, pricePerUnit: 600, totalPrice: 14400 }
      ],
      totalAmount: 104400,
      discountAmount: 4400,
      netAmount: 100000,
      pointsEarned: 100,
      pointsRedeemed: 0,
      date: "2026-03-05",
      month: "2026-03",
      year: 2026,
      paymentMethod: "transfer",
      printedRef: true
    },
    {
      id: "sale-2",
      receiptNo: "REC-2026-002",
      customerId: "cust-3",
      customerName: "Chioma Nwachukwu",
      items: [
        { productId: "prod-turkey", name: "Premium Imported Turkey", quantity: 25, pricePerUnit: 5200, totalPrice: 130000 },
        { productId: "prod-sachet", name: "Pure Sachet Water (Bag)", quantity: 50, pricePerUnit: 400, totalPrice: 20000 }
      ],
      totalAmount: 150000,
      discountAmount: 5000,
      netAmount: 145000,
      pointsEarned: 145,
      pointsRedeemed: 0,
      date: "2026-04-10",
      month: "2026-04",
      year: 2026,
      paymentMethod: "pos",
      printedRef: true
    },
    {
      id: "sale-3",
      receiptNo: "REC-2026-003",
      customerId: "cust-2",
      customerName: "Dr. John Okoro",
      items: [
        { productId: "prod-titus", name: "Titus Fish (Mackerel)", quantity: 10, pricePerUnit: 3800, totalPrice: 38000 },
        { productId: "prod-water", name: "C-Way Table Water", quantity: 12, pricePerUnit: 200, totalPrice: 2400 }
      ],
      totalAmount: 40400,
      discountAmount: 400,
      netAmount: 40000,
      pointsEarned: 40,
      pointsRedeemed: 0,
      date: "2026-04-20",
      month: "2026-04",
      year: 2026,
      paymentMethod: "cash",
      printedRef: false
    },
    {
      id: "sale-4",
      receiptNo: "REC-2026-004",
      customerId: "cust-3",
      customerName: "Chioma Nwachukwu",
      items: [
        { productId: "prod-croaker", name: "Gold Croaker Fish", quantity: 8, pricePerUnit: 4800, totalPrice: 38400 },
        { productId: "prod-coke", name: "Coca-Cola (Pet)", quantity: 24, pricePerUnit: 400, totalPrice: 9600 }
      ],
      totalAmount: 48000,
      discountAmount: 0,
      netAmount: 48000,
      pointsEarned: 48,
      pointsRedeemed: 0,
      date: "2026-05-02",
      month: "2026-05",
      year: 2026,
      paymentMethod: "transfer",
      printedRef: true
    },
    {
      id: "sale-5",
      receiptNo: "REC-2026-005",
      customerId: "cust-1",
      customerName: "Amina Bello",
      items: [
        { productId: "prod-chicken", name: "Local Broiler Chicken", quantity: 12, pricePerUnit: 4500, totalPrice: 54000 }
      ],
      totalAmount: 54000,
      discountAmount: 2000,
      netAmount: 52000,
      pointsEarned: 52,
      pointsRedeemed: 50,
      date: "2026-05-15",
      month: "2026-05",
      year: 2026,
      paymentMethod: "cash",
      printedRef: true
    },
    {
      id: "sale-6",
      receiptNo: "REC-2026-006",
      customerId: "cust-4",
      customerName: "Abba Yusuf",
      items: [
        { productId: "prod-water", name: "C-Way Table Water", quantity: 48, pricePerUnit: 200, totalPrice: 9600 },
        { productId: "prod-pepsi", name: "Pepsi Cola", quantity: 12, pricePerUnit: 400, totalPrice: 4800 }
      ],
      totalAmount: 14400,
      discountAmount: 400,
      netAmount: 14000,
      pointsEarned: 14,
      pointsRedeemed: 0,
      date: "2026-05-28",
      month: "2026-05",
      year: 2026,
      paymentMethod: "pos",
      printedRef: false
    },
    {
      id: "sale-7",
      receiptNo: "REC-2025-001",
      customerId: "cust-3",
      customerName: "Chioma Nwachukwu",
      items: [
        { productId: "prod-chicken", name: "Local Broiler Chicken", quantity: 30, pricePerUnit: 4400, totalPrice: 132000 },
        { productId: "prod-fanta", name: "Fanta Orange (Pet)", quantity: 36, pricePerUnit: 380, totalPrice: 13680 }
      ],
      totalAmount: 145680,
      discountAmount: 5680,
      netAmount: 140000,
      pointsEarned: 140,
      pointsRedeemed: 0,
      date: "2025-11-20",
      month: "2025-11",
      year: 2025,
      paymentMethod: "transfer",
      printedRef: true
    },
    {
      id: "sale-8",
      receiptNo: "REC-2025-002",
      customerId: "cust-1",
      customerName: "Amina Bello",
      items: [
        { productId: "prod-croaker", name: "Gold Croaker Fish", quantity: 15, pricePerUnit: 4600, totalPrice: 69000 }
      ],
      totalAmount: 69000,
      discountAmount: 1000,
      netAmount: 68000,
      pointsEarned: 68,
      pointsRedeemed: 0,
      date: "2025-12-15",
      month: "2025-12",
      year: 2025,
      paymentMethod: "transfer",
      printedRef: true
    }
  ];

  const attendants = [
    { id: "att-1", name: "Fatima Abubakar", password: "123", role: "attendant" },
    { id: "att-2", name: "Aminu Ibrahim", password: "123", role: "attendant" },
    { id: "att-3", name: "Yusuf Haruna", password: "123", role: "attendant" },
    { id: "att-4", name: "Mariya Dauda", password: "123", role: "attendant" }
  ];

  return { products, customers, sales, attendants };
}

// Database Read/Write Utilities
function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const seed = getSeedData();
      fs.writeFileSync(DB_PATH, JSON.stringify(seed, null, 2));
      return seed;
    }
    const raw = fs.readFileSync(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    
    // Defensive checks against missing keys
    if (!parsed.products) parsed.products = [];
    if (!parsed.customers) parsed.customers = [];
    if (!parsed.sales) parsed.sales = [];
    if (!parsed.attendants) {
      parsed.attendants = [
        { id: "att-1", name: "Fatima Abubakar", password: "123", role: "attendant" },
        { id: "att-2", name: "Aminu Ibrahim", password: "123", role: "attendant" },
        { id: "att-3", name: "Yusuf Haruna", password: "123", role: "attendant" },
        { id: "att-4", name: "Mariya Dauda", password: "123", role: "attendant" }
      ];
    }
    return parsed;
  } catch (error) {
    console.error("Error reading database file:", error);
    return getSeedData();
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
    return true;
  } catch (error) {
    console.error("Error writing database file:", error);
    return false;
  }
}

// Products API
app.get("/api/products", (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.post("/api/products", (req, res) => {
  const db = readDB();
  const newItem = {
    id: `prod-${Date.now()}`,
    name: req.body.name,
    category: req.body.category,
    unit: req.body.unit,
    pricePerUnit: Number(req.body.pricePerUnit) || 0,
    costPerUnit: Number(req.body.costPerUnit) || 0,
    stockQuantity: Number(req.body.stockQuantity) || 0,
    minStockLevel: Number(req.body.minStockLevel) || 10,
    description: req.body.description || ""
  };
  db.products.push(newItem);
  writeDB(db);
  res.status(201).json(newItem);
});

app.put("/api/products/:id", (req, res) => {
  const db = readDB();
  const index = db.products.findIndex((p: any) => p.id === req.params.id);
  if (index !== -1) {
    db.products[index] = {
      ...db.products[index],
      name: req.body.name ?? db.products[index].name,
      category: req.body.category ?? db.products[index].category,
      unit: req.body.unit ?? db.products[index].unit,
      pricePerUnit: req.body.pricePerUnit !== undefined ? Number(req.body.pricePerUnit) : db.products[index].pricePerUnit,
      costPerUnit: req.body.costPerUnit !== undefined ? Number(req.body.costPerUnit) : db.products[index].costPerUnit,
      stockQuantity: req.body.stockQuantity !== undefined ? Number(req.body.stockQuantity) : db.products[index].stockQuantity,
      minStockLevel: req.body.minStockLevel !== undefined ? Number(req.body.minStockLevel) : db.products[index].minStockLevel,
      description: req.body.description ?? db.products[index].description
    };
    writeDB(db);
    res.json(db.products[index]);
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

app.delete("/api/products/:id", (req, res) => {
  const db = readDB();
  const filtered = db.products.filter((p: any) => p.id !== req.params.id);
  if (filtered.length !== db.products.length) {
    db.products = filtered;
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Product not found" });
  }
});

// Customers API
app.get("/api/customers", (req, res) => {
  const db = readDB();
  res.json(db.customers);
});

app.post("/api/customers", (req, res) => {
  const db = readDB();
  const newCustomer = {
    id: `cust-${Date.now()}`,
    name: req.body.name,
    phone: req.body.phone || "",
    email: req.body.email || "",
    loyaltyPoints: Number(req.body.loyaltyPoints) || 0,
    createdAt: new Date().toISOString(),
    notes: req.body.notes || "",
    purchaseCount: 0,
    totalSpent: 0
  };
  db.customers.push(newCustomer);
  writeDB(db);
  res.status(201).json(newCustomer);
});

app.put("/api/customers/:id", (req, res) => {
  const db = readDB();
  const index = db.customers.findIndex((c: any) => c.id === req.params.id);
  if (index !== -1) {
    db.customers[index] = {
      ...db.customers[index],
      name: req.body.name ?? db.customers[index].name,
      phone: req.body.phone ?? db.customers[index].phone,
      email: req.body.email ?? db.customers[index].email,
      notes: req.body.notes ?? db.customers[index].notes,
      loyaltyPoints: req.body.loyaltyPoints !== undefined ? Number(req.body.loyaltyPoints) : db.customers[index].loyaltyPoints
    };
    writeDB(db);
    res.json(db.customers[index]);
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
});

app.delete("/api/customers/:id", (req, res) => {
  const db = readDB();
  const filtered = db.customers.filter((c: any) => c.id !== req.params.id);
  if (filtered.length !== db.customers.length) {
    db.customers = filtered;
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Customer not found" });
  }
});

// Attendants API
app.get("/api/attendants", (req, res) => {
  const db = readDB();
  res.json(db.attendants || []);
});

app.post("/api/attendants", (req, res) => {
  const db = readDB();
  const { name, password } = req.body;
  if (!name || !password) {
    return res.status(400).json({ error: "Name and password are required" });
  }
  // Check if attendant name already exists
  const exists = db.attendants.find((a: any) => a.name.toLowerCase() === name.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: "An attendant with this name already exists" });
  }
  const newAttendant = {
    id: `att-${Date.now()}`,
    name,
    password,
    role: "attendant"
  };
  db.attendants.push(newAttendant);
  writeDB(db);
  res.status(201).json(newAttendant);
});

app.put("/api/attendants/:id", (req, res) => {
  const db = readDB();
  const index = db.attendants.findIndex((a: any) => a.id === req.params.id);
  if (index !== -1) {
    const { name, password } = req.body;
    db.attendants[index] = {
      ...db.attendants[index],
      name: name ?? db.attendants[index].name,
      password: password ?? db.attendants[index].password
    };
    writeDB(db);
    res.json(db.attendants[index]);
  } else {
    res.status(404).json({ error: "Attendant not found" });
  }
});

app.delete("/api/attendants/:id", (req, res) => {
  const db = readDB();
  const filtered = db.attendants.filter((a: any) => a.id !== req.params.id);
  if (filtered.length !== db.attendants.length) {
    db.attendants = filtered;
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Attendant not found" });
  }
});

// Sales & Checkout API
app.get("/api/sales", (req, res) => {
  const db = readDB();
  res.json(db.sales);
});

app.post("/api/sales", (req, res) => {
  const db = readDB();
  const { customerId, customerName, items, totalAmount, discountAmount, netAmount, pointsRedeemed, paymentMethod, cashier } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: "Cart can't be empty" });
  }

  // Generate unique receipt number
  const today = new Date();
  const year = today.getFullYear();
  const monthStr = String(today.getMonth() + 1).padStart(2, "0");
  const dayStr = String(today.getDate()).padStart(2, "0");
  const dateStr = `${year}-${monthStr}-${dayStr}`;
  const monthKey = `${year}-${monthStr}`;

  const dayReceiptCount = db.sales.filter((s: any) => s.date === dateStr).length + 1;
  const receiptNo = `REC-${year}${monthStr}${dayStr}-${String(dayReceiptCount).padStart(3, "0")}`;

  // Deduct stock for products and verify availability
  for (const item of items) {
    const product = db.products.find((p: any) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Product ${item.name} not found` });
    }
    if (product.stockQuantity < item.quantity) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}. Available: ${product.stockQuantity} ${product.unit}` });
    }
    // Deduct stock
    product.stockQuantity -= item.quantity;
  }

  // Calculate Loyalty details (1 point for every 1000 Naira spent)
  const earnedAmt = Number(netAmount) || 0;
  const pointsEarned = Math.floor(earnedAmt / 1000);

  // Update customer record if provided
  if (customerId) {
    const customer = db.customers.find((c: any) => c.id === customerId);
    if (customer) {
      customer.purchaseCount = (customer.purchaseCount || 0) + 1;
      customer.totalSpent = (customer.totalSpent || 0) + earnedAmt;
      customer.loyaltyPoints = (customer.loyaltyPoints || 0) + pointsEarned - (Number(pointsRedeemed) || 0);
      if (customer.loyaltyPoints < 0) customer.loyaltyPoints = 0;
      
      // Update customer detailed goods and price list
      if (!customer.purchasedItems) {
        customer.purchasedItems = [];
      }
      items.forEach((itm: any) => {
        customer.purchasedItems.push({
          productId: itm.productId,
          name: itm.name,
          quantity: Number(itm.quantity),
          pricePerUnit: Number(itm.pricePerUnit),
          totalPrice: Number(itm.totalPrice),
          date: dateStr,
          receiptNo
        });
      });
    }
  }

  // Create new Sale Record
  const newSale = {
    id: `sale-${Date.now()}`,
    receiptNo,
    customerId: customerId || null,
    customerName: customerName || "Anonymous Buyer",
    items,
    totalAmount: Number(totalAmount),
    discountAmount: Number(discountAmount) || 0,
    netAmount: earnedAmt,
    pointsEarned,
    pointsRedeemed: Number(pointsRedeemed) || 0,
    date: dateStr,
    month: monthKey,
    year,
    paymentMethod: paymentMethod || "cash",
    printedRef: false,
    cashier: cashier || "General Cashier"
  };

  db.sales.unshift(newSale); // add at start of list
  writeDB(db);

  res.status(201).json({ sale: newSale, products: db.products, customers: db.customers });
});

// Analytics & Reports API
app.get("/api/reports", (req, res) => {
  const db = readDB();
  const sales = db.sales;
  const products = db.products;

  // Let's compute product-level profit margins and sales volumes
  const productStats: Record<string, { name: string; category: string; quantitySold: number; revenue: number; cost: number; profit: number }> = {};
  
  // Initialize productStats
  products.forEach((p: any) => {
    productStats[p.id] = {
      name: p.name,
      category: p.category,
      quantitySold: 0,
      revenue: 0,
      cost: 0,
      profit: 0
    };
  });

  let totalExpenses = 0;
  let totalRevenue = 0;
  let totalCostOfGoods = 0;

  sales.forEach((s: any) => {
    totalRevenue += s.netAmount;
    s.items.forEach((item: any) => {
      const product = products.find((p: any) => p.id === item.productId);
      const costPerUnit = product ? product.costPerUnit : item.pricePerUnit * 0.8; // Fallback to 80% if deleted
      const totalCost = costPerUnit * item.quantity;
      totalCostOfGoods += totalCost;

      if (!productStats[item.productId]) {
        productStats[item.productId] = {
          name: item.name,
          category: product ? product.category : "unknown",
          quantitySold: 0,
          revenue: 0,
          cost: 0,
          profit: 0
        };
      }
      productStats[item.productId].quantitySold += item.quantity;
      productStats[item.productId].revenue += item.totalPrice;
      productStats[item.productId].cost += totalCost;
      productStats[item.productId].profit += (item.totalPrice - totalCost);
    });
  });

  const topProducts = Object.values(productStats)
    .filter((p: any) => p.quantitySold > 0)
    .sort((a: any, b: any) => b.revenue - a.revenue);

  // Group by months for historic chart
  const monthlyLogs: Record<string, { month: string; revenue: number; cost: number; profit: number; count: number }> = {};
  
  sales.forEach((s: any) => {
    const m = s.month; // YYYY-MM
    if (!monthlyLogs[m]) {
      monthlyLogs[m] = { month: m, revenue: 0, cost: 0, profit: 0, count: 0 };
    }
    
    monthlyLogs[m].revenue += s.netAmount;
    monthlyLogs[m].count += 1;
    
    // Estimate product costs for this sale
    let estimatedCost = 0;
    s.items.forEach((item: any) => {
      const prod = products.find((p: any) => p.id === item.productId);
      const cpu = prod ? prod.costPerUnit : item.pricePerUnit * 0.8;
      estimatedCost += cpu * item.quantity;
    });
    monthlyLogs[m].cost += estimatedCost;
    monthlyLogs[m].profit += (s.netAmount - estimatedCost);
  });

  const financialHistory = Object.values(monthlyLogs).sort((a, b) => a.month.localeCompare(b.month));

  res.json({
    summary: {
      totalRevenue,
      totalCostOfGoods,
      totalProfit: totalRevenue - totalCostOfGoods,
      totalSalesCount: sales.length,
      totalCustomersCount: db.customers.length
    },
    topProducts,
    financialHistory
  });
});

// Server-Side Gemini API Copilot
app.post("/api/ai/audit", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const db = readDB();
  const { prompt, type } = req.body;

  if (!apiKey) {
    // Elegant recovery fallback when key is not loaded
    return res.json({
      response: `## ⚠️ Sandbox/Offline Mode is Active

The system is currently running in offline audit mode because a Gemini API key is not configured in this workspace environment. 

### Simulated Quick Audit Recommendations:
1. **Inventory Discrepancy Control**:
   - High-cost products such as **${db.products[1]?.name || 'Imported Turkey'}** have active demands. Setup stock notifications when inventory drops below ${db.products[1]?.minStockLevel || 40} kg.
   - Sachet water and soft drinks move quickly but offer lower overall margins. Focus on bundled marketing (e.g. "Buy 10kg Titus Fish, Get a pack of Coke at 10% off").
   
2. **Loyalty & Customer Rewards Strategy**:
   - **Chioma Nwachukwu** (Points: **${db.customers[2]?.loyaltyPoints || 850}**) is currently your highest-spending partner. Consider awarding a **Bronze Wholesale Loyalty rebate** on her next Turkey pallet purchase.
   - **Amina Bello** (Points: **${db.customers[0]?.loyaltyPoints || 450}**) is highly consistent. Send automated text reminders or provide free Spring Water crates with purchases > 50kg.

*Note: Please paste your **GEMINI_API_KEY** into the **Secrets panel inside Google AI Studio Settings** to unlock full real-time sales auditing, customized stock forecasts, and comprehensive business recommendations.*`
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // Extract core inventory & customer files to append as context
    const productsExcerpt = db.products.map((p: any) => ({
      name: p.name,
      category: p.category,
      stock: p.stockQuantity,
      price: p.pricePerUnit,
      cost: p.costPerUnit,
      minStock: p.minStockLevel
    }));

    const customersExcerpt = db.customers.map((c: any) => ({
      name: c.name,
      points: c.loyaltyPoints,
      purchaseCount: c.purchaseCount,
      totalSpent: c.totalSpent,
      notes: c.notes
    }));

    const recentSalesExcerpt = db.sales.slice(0, 10).map((s: any) => ({
      receipt: s.receiptNo,
      customer: s.customerName,
      net: s.netAmount,
      date: s.date,
      items: s.items.map((i: any) => `${i.name} (${i.quantity}x)`)
    }));

    const systemPrompt = `You are the Lead Financial Auditor & Operational AI Intelligence Copilot for "Frozen Foods and Drinks Hub" (a retail business specializing in frozen chicken, turkey, fishes like Titus, Panda, Kite, and soft drinks like Coke, Pepsi, Malt, Fanta, water).
Using the store's backend databases, analyze, audit, and answer the user query clearly. Frame your answers with structural headings, professional layout, bullet points, and exact metric references.

Current Business Catalog State:
${JSON.stringify(productsExcerpt, null, 2)}

Active Client Directory:
${JSON.stringify(customersExcerpt, null, 2)}

Recent Sales Log Book (Last 10):
${JSON.stringify(recentSalesExcerpt, null, 2)}

Provide actionable, exact, professional financial formulas and feedback. Format exclusively in Markdown without code blocks wrapping the output if possible, keep it tidy. Ensure numbers are listed in standard currency formatting (use standard Naira symbols ₦ or general commas).`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt || "Give me a complete operational audit, potential inventory flags, and a list of customer reward ideas for my frozen food store.",
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      },
    });

    res.json({ response: response.text });
  } catch (err: any) {
    console.error("Gemini API server failure:", err);
    res.status(500).json({ error: "Gemini server process failed to evaluate response.", details: err.message });
  }
});

// Configure Vite middleware in development
const startServer = async () => {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT}`);
  });
};

startServer();
