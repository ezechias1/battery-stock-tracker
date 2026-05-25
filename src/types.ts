export type Voltage = 6 | 12 | 24;

export type Product = {
  id: string;
  name: string;
  brand: string;
  voltage: Voltage;
  ampHours: number;
  intakeCost: number;          // cents
  suggestedSalePrice: number;  // cents
  stockOnHand: number;
};

export type IntakeRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitCost: number;            // cents
  timestamp: number;
};

export type SaleRecord = {
  id: string;
  productId: string;
  quantity: number;
  unitSalePrice: number;       // cents
  timestamp: number;
};
