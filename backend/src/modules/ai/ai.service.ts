import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ProductsService } from '../products/products.service';

/**
 * Service xử lý các tính năng AI sử dụng Google Gemini.
 * Bao gồm tạo embedding vector, tính cosine similarity và RAG chatbot.
 * Nếu GEMINI_API_KEY không được cấu hình, các tính năng AI sẽ bị vô hiệu hóa.
 */
@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private genAI: GoogleGenerativeAI | null = null;

  /**
   * Khởi tạo AiService, kết nối với Google Generative AI nếu API key tồn tại.
   * @param config - ConfigService để đọc biến môi trường GEMINI_API_KEY
   * @param productsService - Service quản lý sản phẩm, dùng để lấy embeddings cho RAG
   */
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
   * Tạo vector embedding cho một đoạn văn bản sử dụng model text-embedding-004.
   * Được dùng để vector hóa sản phẩm và câu hỏi người dùng cho RAG.
   * @param text - Văn bản cần tạo embedding
   * @returns Mảng số thực biểu diễn vector embedding, hoặc mảng rỗng nếu AI chưa được cấu hình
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
   * Tính độ tương đồng cosine giữa hai vector embedding.
   * Kết quả từ 0 (không liên quan) đến 1 (hoàn toàn giống nhau).
   * @param a - Vector thứ nhất
   * @param b - Vector thứ hai
   * @returns Giá trị cosine similarity từ 0 đến 1
   */
  cosineSimilarity(a: number[], b: number[]): number {
    if (!a.length || !b.length) return 0;
    const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
    const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
    const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
    return normA && normB ? dot / (normA * normB) : 0;
  }

  /**
   * Chatbot RAG (Retrieval-Augmented Generation): trả lời câu hỏi dựa trên dữ liệu sản phẩm.
   * Quy trình:
   * 1. Tạo embedding cho câu hỏi
   * 2. Tìm kiếm các sản phẩm liên quan nhất theo cosine similarity
   * 3. Xây dựng context từ top 5 sản phẩm
   * 4. Gửi prompt kèm context đến Gemini để sinh câu trả lời
   * @param query - Câu hỏi của khách hàng
   * @param org_id - ID tổ chức để tìm đúng dữ liệu sản phẩm
   * @returns Câu trả lời được sinh bởi AI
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
   * Index một sản phẩm bằng cách tạo vector embedding và lưu vào database.
   * Cần gọi sau khi tạo hoặc cập nhật sản phẩm để RAG hoạt động chính xác.
   * @param product_id - ID sản phẩm cần index
   * @param name - Tên sản phẩm
   * @param description - Mô tả sản phẩm
   * @param price - Giá sản phẩm (tùy chọn)
   * @returns Thông báo kết quả và product_id đã được index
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
