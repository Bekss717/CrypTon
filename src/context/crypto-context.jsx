import {createContext, useEffect, useState, useContext  } from "react"
import {fakeFetchCrypto, fetchAssets} from "../api.js"
import {percentDifference} from "../utils.js"

const CryptoContext = createContext({
  assets: [],
  crypto: [],
  loading: false,
})

export function CryptoContextProvider({children}) {
  const [loading, setLoading] = useState(false)
  const [crypto, setCrypto] = useState([])
  const [assets, setAssets] = useState([])

  function mapAssets(assets, result) {
    return assets.map((asset) => {
      const coin = result.find((c) => c.id === asset.id)

      if (!coin) return asset

      return {
        grow: asset.buyPrice < coin.price,
        growPercent: percentDifference(asset.buyPrice, coin.price),
        totalAmount: asset.amount * coin.price,
        totalProfit:
          asset.amount * coin.price - asset.amount * asset.buyPrice,
        ...asset,
        name: coin.name,
      }
    })
  }

  useEffect(() => {
    async function preload() {
      setLoading(true)
      const {result} = await fakeFetchCrypto()
      const assets = await fetchAssets()

      setAssets(mapAssets(assets, result))
      setCrypto(result)
      setLoading(false)
    }

    preload()
  }, [])

  function addAsset(newAsset) {
    setAssets((prev) => mapAssets([...prev, newAsset], crypto))
  }

  return <CryptoContext.Provider value={{loading, crypto, assets, addAsset}}>
    {children}
  </CryptoContext.Provider>
}

export default CryptoContext

export function useCrypto() {
  return useContext(CryptoContext)
}