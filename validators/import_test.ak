// This is a test file to diagnose module import issues
use cardano/script_context.{ScriptContext}
use cardano/address.{Address}
use collection/list
use crypto.{VerificationKeyHash}

// Diagnostic test for importing from transaction/value
// use aiken/transaction/value

pub fn hello() -> Bool {
  True
}

// Simple validator for testing imports
pub fn test_spend(_datum, _redeemer, _ctx) -> Bool {
  hello()
} 