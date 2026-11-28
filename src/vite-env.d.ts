/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "mainnet" switches Allowance Guard to Arc Mainnet. Anything else (or unset) means Arc Testnet. */
  readonly VITE_ARC_NETWORK?: string
}
