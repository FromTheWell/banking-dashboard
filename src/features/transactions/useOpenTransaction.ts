import { z } from 'zod'
import {
  useLocation,
  useNavigate,
  useSearchParams,
  type To,
} from 'react-router-dom'

const PARAM = 'transaction'

// Set on the link that opens the panel, so closing knows it can go back.
const OpenedFromListSchema = z.object({ openedFromList: z.literal(true) })

/**
 * The open transaction lives in the URL (?transaction=<id>), next to the
 * filters, so the detail can be shared and survives a reload.
 *
 * Opening adds a history entry: the browser's back button closes the panel.
 * Closing goes back to that entry when the list opened the panel, so history
 * doesn't fill with copies of the list; after a deep link there is nothing in
 * the app to go back to, so it just removes the parameter.
 */
export function useOpenTransaction() {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()

  const openTransactionId = params.get(PARAM)

  const linkTo = (transactionId: string): To => {
    const next = new URLSearchParams(params)
    next.set(PARAM, transactionId)
    return { search: `?${next}` }
  }
  const linkState = { openedFromList: true }

  const close = () => {
    if (OpenedFromListSchema.safeParse(location.state).success) {
      navigate(-1)
      return
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete(PARAM)
        return next
      },
      { replace: true },
    )
  }

  return { openTransactionId, linkTo, linkState, close }
}
