import { ParsedSMS } from '../types/expense';
import { ExpenseCategory } from '../types/expense';
import { rupeesToPaise } from './currency';

// Regex patterns for various Indian bank UPI SMS formats
const SMS_PATTERNS = [
  // PhonePe: "Rs.500 debited from your a/c XXXXXX"
  /Rs\.?(\d+(?:\.\d{1,2})?)\s+debited\s+from\s+your\s+a\/c/i,
  // Google Pay: "INR 500 debited"
  /INR\s+(\d+(?:\.\d{1,2})?)\s+debited/i,
  // Paytm: "₹500 paid to merchant"
  /[₹Rs\.]+\s*(\d+(?:\.\d{1,2})?)\s+paid\s+to/i,
  // HDFC: "Rs.500 debited from A/c No. XXXXXX"
  /Rs\.?(\d+(?:\.\d{1,2})?)\s+debited\s+from\s+A\/c/i,
  // SBI: "Your a/c XXXXXX debited with Rs.500"
  /debited\s+with\s+Rs\.?(\d+(?:\.\d{1,2})?)/i,
  // ICICI: "Rs.500 debited from your account"
  /Rs\.?(\d+(?:\.\d{1,2})?)\s+debited\s+from\s+your\s+account/i,
  // Axis Bank: "INR 500 has been debited"
  /INR\s+(\d+(?:\.\d{1,2})?)\s+has\s+been\s+debited/i,
  // Kotak: "Rs.500 debited from a/c"
  /Rs\.?(\d+(?:\.\d{1,2})?)\s+debited\s+from\s+a\/c/i,
  // Generic: "debited Rs 500" or "deducted Rs 500"
  /(?:debited|deducted|paid|transferred)\s+Rs\.?\s*(\d+(?:\.\d{1,2})?)/i,
  // Credited pattern
  /(?:credited|received)\s+(?:Rs\.?|INR)\s*(\d+(?:\.\d{1,2})?)/i,
  // Amount at start: "500.00 debited"
  /(\d+(?:\.\d{1,2})?)\s+(?:Rs\.?|INR)?\s*(?:has been\s+)?debited/i,
];

const CREDIT_PATTERNS = [
  /credited/i,
  /received/i,
  /credit/i,
  /added to/i,
  /refund/i,
  /cashback/i,
];

const MERCHANT_PATTERNS = [
  /(?:paid to|to merchant|at)\s+([A-Za-z0-9\s&.'-]+?)(?:\s+on|\s+vpa|\s+ref|\s*$)/i,
  /VPA\s+([A-Za-z0-9@.]+)/i,
  /merchant\s+name[:\s]+([A-Za-z0-9\s&.'-]+?)(?:\s+ref|\s*$)/i,
];

const UPI_REF_PATTERNS = [
  /UPI\s+Ref\s+(?:No\.?\s*)?(\d+)/i,
  /Ref\.?\s+(?:No\.?\s*)?(\w+)/i,
  /transaction\s+id[:\s]+(\w+)/i,
  /UTR\s+(?:No\.?\s*)?(\w+)/i,
];

const BANK_KEYWORDS: Record<string, string> = {
  hdfc: 'HDFC Bank',
  sbi: 'State Bank of India',
  icici: 'ICICI Bank',
  axis: 'Axis Bank',
  kotak: 'Kotak Bank',
  pnb: 'Punjab National Bank',
  boi: 'Bank of India',
  canara: 'Canara Bank',
  phonepe: 'PhonePe',
  gpay: 'Google Pay',
  paytm: 'Paytm',
  amazonpay: 'Amazon Pay',
  mobikwik: 'MobiKwik',
};

// Auto-categorization keyword map
const CATEGORY_KEYWORDS: Array<{ keywords: string[]; category: ExpenseCategory }> = [
  { keywords: ['zomato', 'swiggy', 'dominos', 'pizza', 'mcdonald', 'kfc', 'burger king', 'cafe', 'restaurant', 'biryani'], category: 'food_dining' },
  { keywords: ['reliance fresh', 'dmart', 'bigbasket', 'grofers', 'blinkit', 'zepto', 'more supermarket', 'grocery', 'vegetables', 'fruits', 'milk'], category: 'groceries' },
  { keywords: ['ola', 'uber', 'rapido', 'metro', 'bus', 'auto', 'taxi', 'rickshaw', 'train', 'irctc'], category: 'transport' },
  { keywords: ['hp', 'indian oil', 'bharat petroleum', 'iocl', 'hpcl', 'bpcl', 'petrol', 'diesel', 'fuel'], category: 'fuel' },
  { keywords: ['rent', 'housing', 'flat rent', 'room rent'], category: 'rent' },
  { keywords: ['emi', 'loan', 'bajaj finance', 'hdfc home', 'sbi home', 'icici home'], category: 'emi_loan' },
  { keywords: ['electricity', 'bescom', 'msedcl', 'tata power', 'adani electricity', 'water bill', 'gas bill', 'jio', 'airtel', 'vi ', 'bsnl', 'broadband', 'internet'], category: 'utilities' },
  { keywords: ['apollo', 'medplus', 'pharmeasy', '1mg', 'netmeds', 'hospital', 'clinic', 'doctor', 'pharmacy', 'medicine', 'medical', 'diagnostic'], category: 'medical' },
  { keywords: ['school', 'college', 'university', 'tuition', 'coaching', 'byju', 'unacademy', 'coursera', 'udemy', 'fees', 'admission'], category: 'education' },
  { keywords: ['amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'meesho', 'snapdeal', 'shop', 'mall', 'retail'], category: 'shopping' },
  { keywords: ['netflix', 'hotstar', 'prime video', 'sony liv', 'zee5', 'spotify', 'youtube premium', 'bookmyshow', 'pvr', 'inox', 'cinema'], category: 'entertainment' },
  { keywords: ['makemytrip', 'goibibo', 'ixigo', 'cleartrip', 'oyo', 'treebo', 'hotel', 'flight', 'airfare', 'tour'], category: 'travel' },
  { keywords: ['salon', 'spa', 'parlour', 'haircut', 'grooming', 'manicure', 'pedicure'], category: 'personal_care' },
  { keywords: ['zerodha', 'groww', 'upstox', 'sip', 'mutual fund', 'stocks', 'shares', 'lic', 'nps', 'ppf', 'fd', 'investment'], category: 'investment' },
  { keywords: ['insurance', 'premium', 'term plan', 'health insurance', 'bajaj allianz', 'tata aia', 'hdfc life'], category: 'insurance' },
  { keywords: ['temple', 'mandir', 'mosque', 'church', 'gurudwara', 'donation', 'prasad', 'pooja', 'puja', 'religious'], category: 'religious' },
  { keywords: ['gift', 'birthday', 'anniversary', 'wedding gift', 'ngo', 'charity', 'donate'], category: 'gifts_donations' },
];

export function parseSMS(smsBody: string): ParsedSMS | null {
  if (!smsBody) return null;

  const body = smsBody.toLowerCase();

  // Check if it's a financial SMS
  const isFinancial =
    body.includes('debited') ||
    body.includes('credited') ||
    body.includes('paid') ||
    body.includes('upi') ||
    body.includes('transaction') ||
    body.includes('transfer');

  if (!isFinancial) return null;

  // Extract amount
  let amount = 0;
  for (const pattern of SMS_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match?.[1]) {
      amount = rupeesToPaise(parseFloat(match[1]));
      break;
    }
  }

  if (amount === 0) return null;

  // Determine type
  const isCredit = CREDIT_PATTERNS.some(p => p.test(smsBody));
  const type: 'debit' | 'credit' = isCredit ? 'credit' : 'debit';

  // Extract merchant
  let merchant: string | undefined;
  for (const pattern of MERCHANT_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match?.[1]) {
      merchant = match[1].trim();
      break;
    }
  }

  // Extract UPI reference
  let upiRef: string | undefined;
  for (const pattern of UPI_REF_PATTERNS) {
    const match = smsBody.match(pattern);
    if (match?.[1]) {
      upiRef = match[1];
      break;
    }
  }

  // Identify bank
  let bank: string | undefined;
  for (const [keyword, bankName] of Object.entries(BANK_KEYWORDS)) {
    if (body.includes(keyword)) {
      bank = bankName;
      break;
    }
  }

  return {
    amount,
    merchant,
    upiRef,
    bank,
    date: new Date(),
    type,
    rawSMS: smsBody,
  };
}

export function autoCategorize(sms: ParsedSMS): ExpenseCategory {
  const searchText = [
    sms.merchant || '',
    sms.rawSMS,
  ].join(' ').toLowerCase();

  for (const { keywords, category } of CATEGORY_KEYWORDS) {
    if (keywords.some(k => searchText.includes(k))) {
      return category;
    }
  }

  return 'other';
}
