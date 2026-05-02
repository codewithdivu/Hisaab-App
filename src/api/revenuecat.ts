// RevenueCat stub — replace with real implementation when you add:
// npm install react-native-purchases
// See README for full setup instructions.

export const ENTITLEMENT_PREMIUM = 'premium';

export async function initRevenueCat(): Promise<void> {
  console.log('[RevenueCat] Stub — install react-native-purchases to enable');
}

export async function identifyUser(_userId: string): Promise<void> {}

export async function resetUser(): Promise<void> {}

export async function checkPremiumStatus(): Promise<boolean> {
  return false;
}

export async function getCustomerInfo(): Promise<null> {
  return null;
}

export interface SubscriptionPackage {
  identifier: string;
  productIdentifier: string;
  priceString: string;
  title: string;
  description: string;
  isMonthly: boolean;
  raw: unknown;
}

export async function getOfferings(): Promise<SubscriptionPackage[]> {
  return [
    {
      identifier: 'monthly',
      productIdentifier: 'hisaab_premium_monthly',
      priceString: '₹99',
      title: 'Monthly',
      description: 'Billed monthly',
      isMonthly: true,
      raw: null,
    },
    {
      identifier: 'yearly',
      productIdentifier: 'hisaab_premium_yearly',
      priceString: '₹799',
      title: 'Yearly',
      description: 'Billed yearly — save 33%',
      isMonthly: false,
      raw: null,
    },
  ];
}

export async function purchasePackage(_pkg: SubscriptionPackage): Promise<boolean> {
  console.log('[RevenueCat] Stub purchase — install react-native-purchases');
  return false;
}

export async function restorePurchases(): Promise<boolean> {
  return false;
}
