import React from 'react';
import { Badge, HStack, Icon, Tooltip } from '@chakra-ui/react';
import { FiShield } from 'react-icons/fi';

interface ContractBadgeProps {
  isContractBacked?: boolean;
  amount?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ContractBadge: React.FC<ContractBadgeProps> = ({ 
  isContractBacked = false, 
  amount,
  size = 'sm' 
}) => {
  if (!isContractBacked) return null;

  return (
    <Tooltip 
      label={`This bounty has ${amount || 'funds'} locked in a smart contract for security`}
      placement="top"
    >
      <Badge
        colorScheme="green"
        variant="solid"
        size={size}
        borderRadius="full"
        px={2}
        py={1}
      >
        <HStack spacing={1}>
          <Icon as={FiShield} boxSize={3} />
          <span>Contract Secured</span>
        </HStack>
      </Badge>
    </Tooltip>
  );
};

export default ContractBadge; 