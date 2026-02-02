import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { ProductInfo } from '../types/ProductInfo';
import apiService from '../services/api';

type ProductDetailNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;

interface DetailSectionProps {
  title: string;
  children: React.ReactNode;
}

const DetailSection: React.FC<DetailSectionProps> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

interface DetailRowProps {
  label: string;
  value: string | number | boolean | null | undefined;
  isCurrency?: boolean;
  isBoolean?: boolean;
}

const DetailRow: React.FC<DetailRowProps> = ({ label, value, isCurrency, isBoolean }) => {
  let displayValue: string;

  if (value === null || value === undefined || value === '') {
    displayValue = 'N/A';
  } else if (isBoolean) {
    displayValue = value ? 'Yes' : 'No';
  } else if (isCurrency && typeof value === 'number') {
    displayValue = `$${value.toFixed(2)}`;
  } else {
    displayValue = String(value);
  }

  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{displayValue}</Text>
    </View>
  );
};

const ProductDetailScreen: React.FC = () => {
  const navigation = useNavigation<ProductDetailNavigationProp>();
  const route = useRoute<ProductDetailRouteProp>();
  const { productId } = route.params;

  const [product, setProduct] = useState<ProductInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchProduct = useCallback(async () => {
    try {
      const response = await apiService.getProductById(productId);
      if (response.success) {
        setProduct(response.data);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to fetch product details');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchProduct();
  }, [fetchProduct]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProduct();
  }, [fetchProduct]);

  const handleEdit = useCallback(() => {
    if (product) {
      navigation.navigate('ProductForm', { product, mode: 'edit' });
    }
  }, [navigation, product]);

  const handleDelete = useCallback(() => {
    Alert.alert(
      'Delete Product',
      'Are you sure you want to delete this product? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await apiService.deleteProduct(productId);
              Alert.alert('Success', 'Product deleted successfully');
              navigation.goBack();
            } catch (error: any) {
              Alert.alert('Error', error.message || 'Failed to delete product');
              setLoading(false);
            }
          },
        },
      ]
    );
  }, [navigation, productId]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading product details...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Product not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.productName}>
            {product.CPI_Description || product.CPI_InternalName || 'Unnamed Product'}
          </Text>
          <Text style={styles.productId}>ID: {product.CPI_IDLink_XRP}</Text>
          <Text style={styles.autoId}>#{product.CPI_ID}</Text>
        </View>

        <DetailSection title="Basic Information">
          <DetailRow label="Product Type" value={product.CPI_ProductType} />
          <DetailRow label="Product Class" value={product.CPI_ProductClass} />
          <DetailRow label="Internal Name" value={product.CPI_InternalName} />
          <DetailRow label="Description" value={product.CPI_Description} />
          <DetailRow label="Brand GUID" value={product.CPI_BrandGUID} />
          <DetailRow label="NCCP" value={product.CPI_NCCP} />
        </DetailSection>

        <DetailSection title="Fee Settings">
          <DetailRow label="Fee Applicable" value={product.CPI_FeeApplicable} isBoolean />
          <DetailRow label="Fee Amount" value={product.CPI_FeeAmount} isCurrency />
          <DetailRow label="Fee Rate" value={product.CPI_FeeRate} />
          <DetailRow label="Fee Transaction GUID" value={product.CPI_FeeTransactionTypeGUID} />
          <DetailRow label="Auto Admin Fee Check" value={product.CPI_Auto_AdminFee_check} isBoolean />
          <DetailRow label="Dishonour Fee Amount" value={product.CPI_DishonourFeeAmount} isCurrency />
          <DetailRow label="Auto Dishonour Fee Check" value={product.CPI_Auto_DishonourFeeCheck} isBoolean />
          <DetailRow label="Prac Fee Percentage" value={product.CPI_PracFeePercentage} />
          <DetailRow label="Bulk Admin Fee" value={product.CPI_BulkAdminFee} isBoolean />
        </DetailSection>

        <DetailSection title="Interest Settings">
          <DetailRow label="Interest Balance Type" value={product.CPI_Interest_BalanceType} />
          <DetailRow label="Default Interest Balance Type" value={product.CPI_DefaultInterest_BalanceType} />
          <DetailRow label="Default Interest Margin" value={product.CPI_DefaultInterestMargin} />
          <DetailRow label="Interest Charge Method" value={product.CPI_InterestChargemethod} />
          <DetailRow label="Interest Frequency" value={product.CPI_InterestFrequency} />
          <DetailRow label="Auto Interest Adj" value={product.CPI_Auto_InterestAdj} />
          <DetailRow label="Interest Free" value={product.CPI_IsInterestFree} isBoolean />
          <DetailRow label="Rate Display Rounding" value={product.CPI_InterestRateDisplayRounding} />
        </DetailSection>

        <DetailSection title="Redraw Settings">
          <DetailRow label="Is Redraw" value={product.CPI_IsRedraw} />
          <DetailRow label="Min Redraw" value={product.CPI_IsMinRedraw} isCurrency />
          <DetailRow label="Redraw Daily Limit" value={product.CPI_RedrawDailyLimit} isCurrency />
          <DetailRow label="Redraw Fee Applicable" value={product.CPI_Redrawfeeapplicable} isBoolean />
          <DetailRow label="Redraw Fee Amount" value={product.CPI_Redrawfeeamount} isCurrency />
          <DetailRow label="Min Manual Redraw Amount" value={product.CPI_MinManualRedrawAmount} isCurrency />
          <DetailRow label="Redraw Calc" value={product.CPI_RedrawCalc} />
        </DetailSection>

        <DetailSection title="Offset Settings">
          <DetailRow label="Offset Available" value={product.CPI_OffsetAvailable} />
          <DetailRow label="Offset Value" value={product.CPI_Offsetvalue} isCurrency />
          <DetailRow label="Offset Threshold" value={product.CPI_OffsetThreshold} isCurrency />
        </DetailSection>

        <DetailSection title="Payment Settings">
          <DetailRow label="Payment Balance Type" value={product.CPI_xPmt_BalanceType} />
          <DetailRow label="Repayment Link" value={product.CPI_IdLink_Repayment} />
          <DetailRow label="Instalment Due Link" value={product.CPI_IdLink_InstalmentDue} />
          <DetailRow label="Update Payment Amount" value={product.CPI_UpdatePaymentAmount} isBoolean />
          <DetailRow label="Recalculate Payment" value={product.CPI_RecalculatePayment} isBoolean />
          <DetailRow label="Structured Payment" value={product.CPI_StructuredPayment} isBoolean />
          <DetailRow label="IO Repayment Percent" value={product.CPI_IORepaymentPercent} />
          <DetailRow label="Prepayment Limit" value={product.CPI_PrepaymentLimit} isCurrency />
        </DetailSection>

        <DetailSection title="Email Settings">
          <DetailRow label="From Email" value={product.CPI_FromEmail} />
          <DetailRow label="Email Subject" value={product.CPI_EmailSubject} />
          <DetailRow label="No Print Email" value={product.CPI_NoPrintEmail} isBoolean />
        </DetailSection>

        <DetailSection title="Additional Settings">
          <DetailRow label="Grace Days" value={product.CPI_GraceDays} />
          <DetailRow label="Enable Manual Override" value={product.CPI_EnableManualOverride} isBoolean />
          <DetailRow label="Even or Daily Method" value={product.CPI_EvenORDailyMethod} />
          <DetailRow label="Skip Bank Validation" value={product.CPI_SkipBankValidation} isBoolean />
          <DetailRow label="Skip Email/Mobile Validation" value={product.CPI_SkipEmailMobileValidation} isBoolean />
          <DetailRow label="Rate Category Enabled" value={product.CPI_RateCategoryEnabled} isBoolean />
          <DetailRow label="Is Transfer Available" value={product.CPI_IsTransferAvailable} />
          <DetailRow label="Include In Batch Statement" value={product.CPI_IncludeInBatchStatement} />
          <DetailRow label="Statement Decision" value={product.CPI_StatementDecision} />
          <DetailRow label="Is SMSF" value={product.CPI_IsSMSF} />
        </DetailSection>

        <View style={styles.spacer} />
      </ScrollView>

      <View style={styles.actionBar}>
        <TouchableOpacity style={[styles.actionButton, styles.editButton]} onPress={handleEdit}>
          <Text style={styles.actionButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={handleDelete}>
          <Text style={styles.actionButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  backButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 10,
  },
  productName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  productId: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  autoId: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  section: {
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 10,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
  },
  detailRow: {
    flexDirection: 'row',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    flex: 1,
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    flex: 1.5,
    fontSize: 14,
    color: '#333',
    textAlign: 'right',
  },
  spacer: {
    height: 100,
  },
  actionBar: {
    flexDirection: 'row',
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#2196F3',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductDetailScreen;
