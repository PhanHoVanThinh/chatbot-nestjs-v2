import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProductsService } from '../products/products.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor(
    private config: ConfigService,
    private productsService: ProductsService,
  ) {
    const apiKey = this.config.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
    } else {
      this.logger.warn('GEMINI_API_KEY not set — AI features disabled');
    }
  }

  /**
   * Generate text embedding using Gemini
   */
  async generateEmbedding(text: string): Promise<number[]> {
    if (!this.genAI) return [];
    const model = this.genAI.getGenerativeModel({
      model: 'text-embedding-004',
    });
    const result = await model.embedContent(text);
    return result.embedding.values;
  }

  /**
   * Cosine similarity between two vectors
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (!a.length || !b.length) return 0;
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return normA && normB ? dot / (normA * normB) : 0;
  }

  /**
   * RAG: retrieve relevant product context then generate answer
   */
  async chat(query: string, org_id: string): Promise<string> {
    if (!this.genAI) {
      return 'AI service is not configured. Please set GEMINI_API_KEY in .env';
    }

    // 1. Embed query
    const queryEmbedding = await this.generateEmbedding(query);

    // 2. Retrieve product embeddings
    const embeddings = await this.productsService.getEmbeddings(org_id);

    // 3. Rank by similarity
    const ranked = embeddings
      .filter((e) => e.embedding && e.embedding.length > 0)
      .map((e) => ({
        content: e.content,
        score: this.cosineSimilarity(queryEmbedding, e.embedding!),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    const context = ranked.length
      ? ranked.map((r) => r.content).join('\n\n')
      : 'Không có dữ liệu sản phẩm';

    // 4. Generate answer
    const model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const prompt = `Bạn là trợ lý tư vấn khách hàng thông minh. Dựa vào thông tin sản phẩm dưới đây để trả lời câu hỏi của khách.

THÔNG TIN SẢN PHẨM:
${context}

CÂU HỎI CỦA KHÁCH:
${query}

Trả lời ngắn gọn, thân thiện và chính xác:`;

    const result = await model.generateContent(prompt);
    return result.response.text();
  }

  /**
   * Index a product by generating its embedding and saving
   */
  async indexProduct(
    product_id: string,
    name: string,
    description: string,
    price?: number,
  ) {
    const content = `Tên sản phẩm: ${name}\nMô tả: ${description || ''}\nGiá: ${price ? price.toLocaleString('vi-VN') + ' đồng' : 'Liên hệ'}`;
    const embedding = await this.generateEmbedding(content);
    await this.productsService.saveEmbedding(product_id, content, embedding);
    return { message: 'Product indexed', product_id };
  }
}
