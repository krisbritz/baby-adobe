import { GenerativeFillRequest, GenerativeFillResponse } from '../../types/ai.types'
import { generateCacheKey, imageDataToBlob, blobToImageData } from '../../utils/cacheUtils'

interface CachedEntry {
  key: string
  variations: Blob[]
  width: number
  height: number
  processingTime: number
  confidence: number[]
  timestamp: number
  accessCount: number
  lastAccessed: number
}

interface CacheStats {
  hits: number
  misses: number
  evictions: number
  totalSize: number
}

/**
 * LRU Cache for Generative Fill results using IndexedDB
 * Implements the caching strategy from the PRD:
 * - Store up to 50 results
 * - LRU eviction policy
 * - Cache key: image hash + mask hash + prompt + parameters
 * - Maximum cache size: 2GB (configurable)
 */
export class GenerativeFillCache {
  private dbName = 'generative-fill-cache'
  private storeName = 'generations'
  private dbVersion = 1
  private maxEntries = 50
  private maxSizeBytes = 2 * 1024 * 1024 * 1024 // 2GB default
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    evictions: 0,
    totalSize: 0,
  }

  private db: IDBDatabase | null = null
  private initPromise: Promise<void> | null = null

  constructor(maxEntries?: number, maxSizeBytes?: number) {
    if (maxEntries !== undefined) this.maxEntries = maxEntries
    if (maxSizeBytes !== undefined) this.maxSizeBytes = maxSizeBytes
  }

  /**
   * Initialize IndexedDB database
   */
  private async init(): Promise<void> {
    if (this.db) return
    if (this.initPromise) return this.initPromise

    this.initPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.dbVersion)

      request.onerror = () => reject(request.error)
      request.onsuccess = () => {
        this.db = request.result
        resolve()
      }

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result
        if (!db.objectStoreNames.contains(this.storeName)) {
          const store = db.createObjectStore(this.storeName, { keyPath: 'key' })
          store.createIndex('lastAccessed', 'lastAccessed', { unique: false })
          store.createIndex('timestamp', 'timestamp', { unique: false })
        }
      }
    })

    return this.initPromise
  }

  /**
   * Get cached result if available
   */
  async get(request: GenerativeFillRequest): Promise<GenerativeFillResponse | null> {
    await this.init()
    if (!this.db) return null

    const key = await generateCacheKey(
      request.imageData,
      request.mask,
      request.prompt,
      request.creativity,
      request.stylePreservation,
      request.numVariations,
      request.resolutionMode,
      request.lightingConsistency,
      request.perspectivePreservation,
      request.randomSeed
    )

    return new Promise((resolve) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const getRequest = store.get(key)

      getRequest.onsuccess = async () => {
        const entry = getRequest.result as CachedEntry | undefined

        if (entry) {
          // Cache hit - update access info
          entry.accessCount++
          entry.lastAccessed = Date.now()

          const updateRequest = store.put(entry)
          updateRequest.onsuccess = async () => {
            // Convert blobs back to ImageData
            const variations: ImageData[] = []
            for (const blob of entry.variations) {
              try {
                const imageData = await blobToImageData(blob, entry.width, entry.height)
                variations.push(imageData)
              } catch (error) {
                console.error('Failed to convert cached blob to ImageData:', error)
                this.stats.misses++
                resolve(null)
                return
              }
            }

            this.stats.hits++
            resolve({
              variations,
              processingTime: entry.processingTime,
              confidence: entry.confidence,
              fromCache: true,
            })
          }

          updateRequest.onerror = () => {
            this.stats.misses++
            resolve(null)
          }
        } else {
          // Cache miss
          this.stats.misses++
          resolve(null)
        }
      }

      getRequest.onerror = () => {
        this.stats.misses++
        resolve(null)
      }
    })
  }

  /**
   * Store a result in the cache
   */
  async set(request: GenerativeFillRequest, response: GenerativeFillResponse): Promise<void> {
    await this.init()
    if (!this.db) return

    const key = await generateCacheKey(
      request.imageData,
      request.mask,
      request.prompt,
      request.creativity,
      request.stylePreservation,
      request.numVariations,
      request.resolutionMode,
      request.lightingConsistency,
      request.perspectivePreservation,
      request.randomSeed
    )

    // Convert ImageData variations to blobs
    const variationBlobs: Blob[] = []
    let width = 0
    let height = 0

    for (const variation of response.variations) {
      width = variation.width
      height = variation.height
      const blob = await imageDataToBlob(variation)
      variationBlobs.push(blob)
    }

    // Calculate size
    let totalSize = 0
    for (const blob of variationBlobs) {
      totalSize += blob.size
    }

    // Check if we need to evict entries
    await this.evictIfNeeded(totalSize)

    const entry: CachedEntry = {
      key,
      variations: variationBlobs,
      width,
      height,
      processingTime: response.processingTime,
      confidence: response.confidence,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccessed: Date.now(),
    }

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const putRequest = store.put(entry)

      putRequest.onsuccess = () => {
        this.stats.totalSize += totalSize
        resolve()
      }

      putRequest.onerror = () => reject(putRequest.error)
    })
  }

  /**
   * Evict least recently used entries if cache is full
   */
  private async evictIfNeeded(newEntrySize: number): Promise<void> {
    if (!this.db) return

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const index = store.index('lastAccessed')
      const request = index.getAll()

      request.onsuccess = async () => {
        const entries = request.result as CachedEntry[]
        
        // Sort by last accessed (oldest first)
        entries.sort((a, b) => a.lastAccessed - b.lastAccessed)

        // Check if we need to evict based on count
        let entriesToKeep = entries
        if (entries.length >= this.maxEntries) {
          const toEvict = entries.length - this.maxEntries + 1 // +1 for new entry
          entriesToKeep = entries.slice(toEvict)
          
          // Evict oldest entries
          for (let i = 0; i < toEvict; i++) {
            const entry = entries[i]
            let entrySize = 0
            for (const blob of entry.variations) {
              entrySize += blob.size
            }
            this.stats.totalSize -= entrySize
            this.stats.evictions++
            
            const deleteRequest = store.delete(entry.key)
            await new Promise<void>((res) => {
              deleteRequest.onsuccess = () => res()
              deleteRequest.onerror = () => res()
            })
          }
        }

        // Check if we need to evict based on size
        let currentSize = this.stats.totalSize
        for (const entry of entriesToKeep) {
          let entrySize = 0
          for (const blob of entry.variations) {
            entrySize += blob.size
          }
          currentSize += entrySize
        }

        if (currentSize + newEntrySize > this.maxSizeBytes) {
          // Evict until we have enough space
          for (const entry of entriesToKeep) {
            if (currentSize + newEntrySize <= this.maxSizeBytes) break

            let entrySize = 0
            for (const blob of entry.variations) {
              entrySize += blob.size
            }
            currentSize -= entrySize
            this.stats.totalSize -= entrySize
            this.stats.evictions++

            const deleteRequest = store.delete(entry.key)
            await new Promise<void>((res) => {
              deleteRequest.onsuccess = () => res()
              deleteRequest.onerror = () => res()
            })
          }
        }

        resolve()
      }

      request.onerror = () => reject(request.error)
    })
  }

  /**
   * Clear all cached entries
   */
  async clear(): Promise<void> {
    await this.init()
    if (!this.db) return

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readwrite')
      const store = transaction.objectStore(this.storeName)
      const request = store.clear()

      request.onsuccess = () => {
        this.stats.totalSize = 0
        resolve()
      }

      request.onerror = () => reject(request.error)
    })
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats & { hitRate: number; entryCount: number } {
    const total = this.stats.hits + this.stats.misses
    const hitRate = total > 0 ? this.stats.hits / total : 0

    return {
      ...this.stats,
      hitRate,
      entryCount: 0, // Would need to query DB for actual count
    }
  }

  /**
   * Get the number of cached entries
   */
  async getEntryCount(): Promise<number> {
    await this.init()
    if (!this.db) return 0

    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([this.storeName], 'readonly')
      const store = transaction.objectStore(this.storeName)
      const request = store.count()

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
  }
}
