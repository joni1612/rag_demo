export interface Citation {
  source: string
  page: number
  snippet: string
}

export interface IngestResponse {
  filename: string
  pages_processed: number
  chunks_stored: number
  message: string
}
