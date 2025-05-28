import React, { useState, useEffect } from 'react';
import { Text, HStack, Spinner, Tooltip } from '@chakra-ui/react';
import { formatAdaWithUsd, formatUsdFromAda, getCachedAdaPrice, adaToUsd } from '../utils/adaPrice';

interface AdaPriceProps {
  amount: number;
  showUsdOnly?: boolean;
  showAdaOnly?: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  color?: string;
  fontWeight?: string;
}

const AdaPrice: React.FC<AdaPriceProps> = ({ 
  amount, 
  showUsdOnly = false, 
  showAdaOnly = false,
  size = 'md',
  color,
  fontWeight
}) => {
  const [usdValue, setUsdValue] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const loadPrice = async () => {
      try {
        setLoading(true);
        setError(false);
        
        // Try to get cached price first for immediate display
        const cachedPrice = getCachedAdaPrice();
        if (cachedPrice) {
          setUsdValue(amount * cachedPrice);
          setLoading(false);
        }
        
        // Then fetch fresh price
        const usd = await adaToUsd(amount);
        setUsdValue(usd);
        setLoading(false);
      } catch (err) {
        console.error('Error loading ADA price:', err);
        setError(true);
        setLoading(false);
      }
    };

    if (amount > 0) {
      loadPrice();
    } else {
      setLoading(false);
    }
  }, [amount]);

  if (amount <= 0) {
    return <Text fontSize={size} color={color} fontWeight={fontWeight}>--</Text>;
  }

  if (loading) {
    return (
      <HStack spacing={1}>
        {!showUsdOnly && (
          <Text fontSize={size} color={color} fontWeight={fontWeight}>
            {amount} ADA
          </Text>
        )}
        <Spinner size="xs" />
      </HStack>
    );
  }

  if (error || usdValue === null) {
    return (
      <Text fontSize={size} color={color} fontWeight={fontWeight}>
        {showUsdOnly ? '$--' : `${amount} ADA`}
      </Text>
    );
  }

  if (showUsdOnly) {
    return (
      <Tooltip label={`${amount} ADA`} placement="top">
        <Text fontSize={size} color={color} fontWeight={fontWeight}>
          ${usdValue.toFixed(2)}
        </Text>
      </Tooltip>
    );
  }

  if (showAdaOnly) {
    return (
      <Tooltip label={`~$${usdValue.toFixed(2)} USD`} placement="top">
        <Text fontSize={size} color={color} fontWeight={fontWeight}>
          {amount} ADA
        </Text>
      </Tooltip>
    );
  }

  // Show both ADA and USD
  return (
    <HStack spacing={1}>
      <Text fontSize={size} color={color} fontWeight={fontWeight}>
        {amount} ADA
      </Text>
      <Text fontSize={size} color="gray.500" fontWeight="normal">
        (~${usdValue.toFixed(2)})
      </Text>
    </HStack>
  );
};

export default AdaPrice; 