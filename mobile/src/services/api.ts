import axios, { AxiosInstance } from 'axios';
import {
  ProductInfo,
  ProductInfoFormData,
  PaginatedResponse,
  SingleResponse,
} from '../types/ProductInfo';

// Configure your API base URL here
// For Android emulator use: http://10.0.2.2:3000
// For iOS simulator use: http://localhost:3000
// For physical device use your computer's IP address
const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor for logging
    this.api.interceptors.request.use(
      (config) => {
        console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        console.error('API Response Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  /**
   * Set the API base URL (useful for configuring at runtime)
   */
  setBaseUrl(url: string) {
    this.api.defaults.baseURL = url;
  }

  /**
   * Get all products with pagination and search
   */
  async getProducts(
    page: number = 1,
    limit: number = 50,
    search: string = ''
  ): Promise<PaginatedResponse<ProductInfo>> {
    const response = await this.api.get<PaginatedResponse<ProductInfo>>('/products', {
      params: { page, limit, search },
    });
    return response.data;
  }

  /**
   * Get a single product by ID (CPI_IDLink_XRP)
   */
  async getProductById(id: string): Promise<SingleResponse<ProductInfo>> {
    const response = await this.api.get<SingleResponse<ProductInfo>>(`/products/${id}`);
    return response.data;
  }

  /**
   * Get a single product by CPI_ID (auto-increment ID)
   */
  async getProductByAutoId(cpiId: number): Promise<SingleResponse<ProductInfo>> {
    const response = await this.api.get<SingleResponse<ProductInfo>>(`/products/auto/${cpiId}`);
    return response.data;
  }

  /**
   * Create a new product
   */
  async createProduct(data: ProductInfoFormData): Promise<SingleResponse<ProductInfo>> {
    const response = await this.api.post<SingleResponse<ProductInfo>>('/products', data);
    return response.data;
  }

  /**
   * Update an existing product
   */
  async updateProduct(
    id: string,
    data: ProductInfoFormData
  ): Promise<SingleResponse<ProductInfo>> {
    const response = await this.api.put<SingleResponse<ProductInfo>>(`/products/${id}`, data);
    return response.data;
  }

  /**
   * Delete a product
   */
  async deleteProduct(id: string): Promise<SingleResponse<ProductInfo>> {
    const response = await this.api.delete<SingleResponse<ProductInfo>>(`/products/${id}`);
    return response.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<{ status: string; database: string; timestamp: string }> {
    const response = await this.api.get('/health');
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
