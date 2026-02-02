import { ProductInfo } from '../types/ProductInfo';

export type RootStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: string };
  ProductForm: { product?: ProductInfo; mode: 'create' | 'edit' };
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
