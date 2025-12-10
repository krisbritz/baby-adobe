import { GenerativeFillRequest, GenerativeFillResponse, ContextAnalysis, PromptSuggestion } from '../../types/ai.types'

export interface IGenerativeFillService {
  generate(request: GenerativeFillRequest, signal?: AbortSignal): Promise<GenerativeFillResponse>
  analyzeContext(imageData: ImageData, mask: ImageData): Promise<ContextAnalysis>
  suggestPrompts(context: ContextAnalysis): Promise<PromptSuggestion[]>
  cancel?(): void
}

export abstract class GenerativeFillService implements IGenerativeFillService {
  abstract generate(request: GenerativeFillRequest, signal?: AbortSignal): Promise<GenerativeFillResponse>
  abstract analyzeContext(imageData: ImageData, mask: ImageData): Promise<ContextAnalysis>
  abstract suggestPrompts(context: ContextAnalysis): Promise<PromptSuggestion[]>
  cancel?(): void
}

