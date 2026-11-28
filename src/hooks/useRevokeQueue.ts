import { useCallback, useRef, useState } from 'react'
import { erc20Abi, type Hex } from 'viem'
import { useAccount, useSwitchChain, useWriteContract } from 'wagmi'
import { CHAIN_ID, NETWORK_LABEL, publicClient } from '@/lib/chain'
import { nftAbi } from '@/lib/inspect'
import type { Approval } from '@/lib/types'

export type Action = { type: 'revoke' } | { type: 'limit'; amount: bigint }
/** done = confirmed on the network. rejected = the user declined in the wallet. */
export type StepState = 'queued' | 'signing' | 'confirming' | 'done' | 'failed' | 'rejected' | 'skipped'

export interface Step {
  approval: Approval
  action: Action
  state: StepState
  txHash?: Hex
  error?: string
}

function isRejection(e: unknown): boolean {
  const err = e as { name?: string; code?: number; message?: string; cause?: { code?: number } }
  const msg = (err?.message ?? '').toLowerCase()
  return err?.code === 4001 || err?.cause?.code === 4001 || err?.name === 'UserRejectedRequestError' || msg.includes('user rejected') || msg.includes('user denied')
}

/** Runs permission changes one wallet signature at a time and reports real state. */
export function useRevokeQueue(onSettled: () => void) {
  const { chainId } = useAccount()
  const { switchChainAsync } = useSwitchChain()
  const { writeContractAsync } = useWriteContract()
  const [steps, setSteps] = useState<Step[]>([])
  const [running, setRunning] = useState(false)
  const stopRef = useRef(false)

  const patch = useCallback((id: string, p: Partial<Step>) => {
    setSteps((prev) => prev.map((s) => (s.approval.id === id ? { ...s, ...p } : s)))
  }, [])

  const run = useCallback(
    async (jobs: { approval: Approval; action: Action }[]) => {
      if (running || jobs.length === 0) return
      stopRef.current = false
      setRunning(true)
      setSteps(jobs.map((j) => ({ ...j, state: 'queued' })))

      try {
        if (chainId !== CHAIN_ID) await switchChainAsync({ chainId: CHAIN_ID })
      } catch {
        setSteps(jobs.map((j) => ({ ...j, state: 'skipped', error: `Switch your wallet to ${NETWORK_LABEL} to continue` })))
        setRunning(false)
        return
      }

      for (let i = 0; i < jobs.length; i++) {
        const { approval: a, action } = jobs[i]
        if (stopRef.current) {
          jobs.slice(i).forEach((j) => patch(j.approval.id, { state: 'skipped', error: 'Not started: you stopped the cleanup' }))
          break
        }
        patch(a.id, { state: 'signing' })
        try {
          const hash =
            a.kind === 'nft'
              ? await writeContractAsync({
                  address: a.token,
                  abi: nftAbi,
                  functionName: 'setApprovalForAll',
                  args: [a.spender, false],
                  chainId: CHAIN_ID,
                })
              : await writeContractAsync({
                  address: a.token,
                  abi: erc20Abi,
                  functionName: 'approve',
                  args: [a.spender, action.type === 'limit' ? action.amount : 0n],
                  chainId: CHAIN_ID,
                })
          patch(a.id, { state: 'confirming', txHash: hash })
          const receipt = await publicClient.waitForTransactionReceipt({ hash })
          patch(a.id, receipt.status === 'success' ? { state: 'done' } : { state: 'failed', error: 'The transaction failed' })
        } catch (e) {
          if (isRejection(e)) {
            patch(a.id, { state: 'rejected', error: 'You rejected the request in your wallet' })
            jobs.slice(i + 1).forEach((j) => patch(j.approval.id, { state: 'skipped', error: 'Not started' }))
            break
          }
          patch(a.id, { state: 'failed', error: 'Could not send the transaction. Please try again' })
        }
      }

      setRunning(false)
      onSettled()
    },
    [running, chainId, switchChainAsync, writeContractAsync, patch, onSettled],
  )

  const stop = useCallback(() => {
    stopRef.current = true
  }, [])
  const dismiss = useCallback(() => setSteps([]), [])

  return { steps, running, run, stop, dismiss }
}
