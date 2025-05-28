// ADA Price Utility
// Uses CoinGecko API to fetch current ADA price and convert to USD

interface PriceData {
  usd: number;
  lastUpdated: number;
}

// Cache ADA price for 5 minutes to avoid excessive API calls
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds
let cachedPrice: PriceData | null = null;

// Fetch current ADA price from CoinGecko API
export const fetchAdaPrice = async (): Promise<number> => {
  try {
    // Check if we have cached data that's still valid
    if (cachedPrice && Date.now() - cachedPrice.lastUpdated < CACHE_DURATION) {
      console.log('Using cached ADA price:', cachedPrice.usd);
      return cachedPrice.usd;
    }

    console.log('Fetching fresh ADA price from CoinGecko...');
    const response = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=cardano&vs_currencies=usd'
    );
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    const price = data.cardano?.usd;
    
    if (typeof price !== 'number') {
      throw new Error('Invalid price data received');
    }
    
    // Cache the price
    cachedPrice = {
      usd: price,
      lastUpdated: Date.now()
    };
    
    console.log('Fresh ADA price fetched:', price);
    return price;
  } catch (error) {
    console.error('Error fetching ADA price:', error);
    
    // Return cached price if available, otherwise fallback
    if (cachedPrice) {
      console.log('Using cached ADA price due to fetch error:', cachedPrice.usd);
      return cachedPrice.usd;
    }
    
    // Fallback price if no cache and API fails
    console.log('Using fallback ADA price: $0.50');
    return 0.50; // Reasonable fallback
  }
};

// Convert ADA amount to USD
export const adaToUsd = async (adaAmount: number): Promise<number> => {
  const price = await fetchAdaPrice();
  return adaAmount * price;
};

// Format ADA amount with USD equivalent
export const formatAdaWithUsd = async (adaAmount: number): Promise<string> => {
  try {
    const usdValue = await adaToUsd(adaAmount);
    return `${adaAmount} ADA (~$${usdValue.toFixed(2)})`;
  } catch (error) {
    console.error('Error formatting ADA with USD:', error);
    return `${adaAmount} ADA`;
  }
};

// Format USD value from ADA amount
export const formatUsdFromAda = async (adaAmount: number): Promise<string> => {
  try {
    const usdValue = await adaToUsd(adaAmount);
    return `$${usdValue.toFixed(2)}`;
  } catch (error) {
    console.error('Error formatting USD from ADA:', error);
    return '$--';
  }
};

// Get cached price without making API call (for immediate display)
export const getCachedAdaPrice = (): number | null => {
  if (cachedPrice && Date.now() - cachedPrice.lastUpdated < CACHE_DURATION) {
    return cachedPrice.usd;
  }
  return null;
};

// Preload ADA price (call this on app startup)
export const preloadAdaPrice = async (): Promise<void> => {
  try {
    await fetchAdaPrice();
    console.log('ADA price preloaded successfully');
  } catch (error) {
    console.error('Failed to preload ADA price:', error);
  }
}; 