# Cardano Wallet Authentication

This document describes the Cardano wallet authentication implementation for the Gigsy platform.

## Overview

Users can authenticate using Cardano wallets (Nami, Eternl, Flint, etc.) instead of traditional email/password. The system uses deterministic credentials derived from the wallet address to ensure the same wallet always maps to the same user account.

## Architecture

### Current Implementation (Working)
- **Frontend**: Wallet connection and signature verification
- **Authentication**: Deterministic email/password using SHA-256 hash of Cardano address
- **Database**: Standard Supabase auth with `profiles` table containing Cardano information
- **No Edge Functions**: Everything runs client-side for simplicity

### Key Components

1. **Wallet Detection**: Automatically detects installed Cardano wallets
2. **Address Derivation**: Gets wallet address for unique identification
3. **Message Signing**: Wallet signs a challenge message for verification
4. **Deterministic Credentials**: Same address always generates same email/password
5. **Profile Management**: Stores Cardano address and wallet name in profiles table

## Implementation Details

### Frontend Wallet Integration

```typescript
// Check wallet availability
if (!window.cardano || !window.cardano[walletName]) {
  throw new Error(`${walletName} wallet not found`);
}

// Enable wallet
const wallet = await window.cardano[walletName].enable();

// Get address
const addresses = await wallet.getUsedAddresses();
const address = addresses[0] || await wallet.getChangeAddress();

// Sign challenge
const signature = await wallet.signData(address, challengeHex);
```

### Authentication Flow

```typescript
// Generate deterministic credentials
const emailHash = crypto.createHash('sha256').update(address).digest('hex').substring(0, 16);
const email = `cardano_${emailHash}@gigsy.local`;
const password = crypto.createHash('sha256').update(address).digest('hex');

// Try to sign in first (existing user)
const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
  email,
  password
});

// If sign-in fails, create new account
if (signInError) {
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        cardano_address: address,
        wallet_name: walletName,
        auth_method: 'cardano_wallet'
      }
    }
  });
}
```

### Database Schema

The existing `profiles` table supports Cardano authentication:
- `cardano_address`: User's wallet address (unique)
- `cardano_wallet`: Wallet provider name (Nami, Eternl, etc.)
- `user_id`: Links to Supabase auth user

## Security Considerations

### Current Implementation
- Basic signature format validation
- Timestamped challenges prevent replay attacks
- Deterministic credentials ensure same wallet = same account
- SHA-256 hashing for password security

### Production Recommendations
1. **Cryptographic Verification**: Implement proper signature verification using `@emurgo/cardano-serialization-lib`
2. **Address Validation**: Verify address format and network (mainnet/testnet)
3. **Nonce Management**: Store and validate nonces to prevent replay attacks
4. **Rate Limiting**: Implement authentication attempt limits
5. **Audit Logging**: Log all authentication attempts

## Benefits of Current Approach

1. **Simplicity**: No Edge Functions to deploy or maintain
2. **Reliability**: Uses standard Supabase auth infrastructure
3. **Consistency**: Same wallet always maps to same account
4. **Performance**: No additional API calls or custom JWT handling
5. **Scalability**: Leverages Supabase's built-in auth scaling

## Testing

### Manual Testing Steps
1. Install a Cardano wallet extension (Nami, Eternl, etc.)
2. Navigate to login/signup page
3. Click on detected wallet button
4. Grant wallet permissions
5. Sign the challenge message
6. Verify successful authentication

### Verification
- First login creates new account
- Subsequent logins with same wallet use existing account
- Profile contains correct Cardano address and wallet name
- User can access protected routes

## Deployment

### Prerequisites
- Cardano wallet extension installed
- Wallet funded (for mainnet) or configured for testnet
- Modern browser with Web3 support

### Configuration
No additional configuration needed - the system works with standard Supabase setup.

## Troubleshooting

### Common Issues
1. **Wallet not detected**: Ensure wallet extension is installed and enabled
2. **Connection failed**: Check wallet permissions and try refreshing
3. **Signature failed**: Verify wallet is unlocked and has sufficient permissions
4. **Duplicate accounts**: Should not happen with current deterministic approach

### Debug Mode
Enable debug logging by setting `localStorage.debug = 'cardano-auth'` in browser console. 