import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../services/api.js'

export default function useApi(loader) {
  const [result, setResult] = useState({ loader: null, version: -1, data: null, error: '', loading: true })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    Promise.resolve()
      .then(loader)
      .then((result) => {
        if (active) setResult({ loader, version, data: result, error: '', loading: false })
      })
      .catch((requestError) => {
        if (active) setResult({ loader, version, data: null, error: getErrorMessage(requestError), loading: false })
      })
    return () => { active = false }
  }, [loader, version])

  const refresh = useCallback(() => setVersion((current) => current + 1), [])
  const isCurrent = result.loader === loader && result.version === version
  return {
    data: isCurrent ? result.data : null,
    setData: (data) => setResult((current) => ({ ...current, data })),
    loading: !isCurrent || result.loading,
    error: isCurrent ? result.error : '',
    refresh,
  }
}
