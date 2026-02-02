import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { ProductInfoFormData } from '../types/ProductInfo';
import apiService from '../services/api';

type ProductFormNavigationProp = NativeStackNavigationProp<RootStackParamList, 'ProductForm'>;
type ProductFormRouteProp = RouteProp<RootStackParamList, 'ProductForm'>;

interface FormFieldProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad' | 'email-address';
  multiline?: boolean;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  multiline = false,
}) => (
  <View style={styles.fieldContainer}>
    <Text style={styles.fieldLabel}>{label}</Text>
    <TextInput
      style={[styles.input, multiline && styles.multilineInput]}
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      keyboardType={keyboardType}
      multiline={multiline}
      numberOfLines={multiline ? 4 : 1}
    />
  </View>
);

interface SwitchFieldProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

const SwitchField: React.FC<SwitchFieldProps> = ({ label, value, onValueChange }) => (
  <View style={styles.switchContainer}>
    <Text style={styles.switchLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onValueChange}
      trackColor={{ false: '#ccc', true: '#81b0ff' }}
      thumbColor={value ? '#2196F3' : '#f4f3f4'}
    />
  </View>
);

interface FormSectionProps {
  title: string;
  children: React.ReactNode;
}

const FormSection: React.FC<FormSectionProps> = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {children}
  </View>
);

const ProductFormScreen: React.FC = () => {
  const navigation = useNavigation<ProductFormNavigationProp>();
  const route = useRoute<ProductFormRouteProp>();
  const { product, mode } = route.params;

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductInfoFormData>({
    CPI_Description: product?.CPI_Description || '',
    CPI_InternalName: product?.CPI_InternalName || '',
    CPI_ProductType: product?.CPI_ProductType || '',
    CPI_ProductClass: product?.CPI_ProductClass || '',
    CPI_BrandGUID: product?.CPI_BrandGUID || '',
    CPI_NCCP: product?.CPI_NCCP || '',
    CPI_FeeApplicable: product?.CPI_FeeApplicable || false,
    CPI_FeeAmount: product?.CPI_FeeAmount || 0,
    CPI_FeeRate: product?.CPI_FeeRate || 0,
    CPI_Auto_AdminFee_check: product?.CPI_Auto_AdminFee_check || false,
    CPI_DishonourFeeAmount: product?.CPI_DishonourFeeAmount || 0,
    CPI_Auto_DishonourFeeCheck: product?.CPI_Auto_DishonourFeeCheck || false,
    CPI_PracFeePercentage: product?.CPI_PracFeePercentage || 0,
    CPI_BulkAdminFee: product?.CPI_BulkAdminFee || false,
    CPI_Interest_BalanceType: product?.CPI_Interest_BalanceType || '',
    CPI_DefaultInterest_BalanceType: product?.CPI_DefaultInterest_BalanceType || '',
    CPI_DefaultInterestMargin: product?.CPI_DefaultInterestMargin || 0,
    CPI_InterestChargemethod: product?.CPI_InterestChargemethod || '',
    CPI_InterestFrequency: product?.CPI_InterestFrequency || '',
    CPI_Auto_InterestAdj: product?.CPI_Auto_InterestAdj || '',
    CPI_IsInterestFree: product?.CPI_IsInterestFree || false,
    CPI_InterestRateDisplayRounding: product?.CPI_InterestRateDisplayRounding || 2,
    CPI_IsRedraw: product?.CPI_IsRedraw || 'No',
    CPI_IsMinRedraw: product?.CPI_IsMinRedraw || 0,
    CPI_RedrawDailyLimit: product?.CPI_RedrawDailyLimit || 0,
    CPI_Redrawfeeapplicable: product?.CPI_Redrawfeeapplicable || false,
    CPI_Redrawfeeamount: product?.CPI_Redrawfeeamount || 0,
    CPI_MinManualRedrawAmount: product?.CPI_MinManualRedrawAmount || 0,
    CPI_RedrawCalc: product?.CPI_RedrawCalc || '',
    CPI_OffsetAvailable: product?.CPI_OffsetAvailable || 'No',
    CPI_Offsetvalue: product?.CPI_Offsetvalue || 0,
    CPI_OffsetThreshold: product?.CPI_OffsetThreshold || 0,
    CPI_xPmt_BalanceType: product?.CPI_xPmt_BalanceType || '',
    CPI_UpdatePaymentAmount: product?.CPI_UpdatePaymentAmount || false,
    CPI_RecalculatePayment: product?.CPI_RecalculatePayment || false,
    CPI_StructuredPayment: product?.CPI_StructuredPayment || false,
    CPI_IORepaymentPercent: product?.CPI_IORepaymentPercent || 0,
    CPI_PrepaymentLimit: product?.CPI_PrepaymentLimit || 0,
    CPI_FromEmail: product?.CPI_FromEmail || '',
    CPI_EmailSubject: product?.CPI_EmailSubject || '',
    CPI_EmailBody: product?.CPI_EmailBody || '',
    CPI_NoPrintEmail: product?.CPI_NoPrintEmail || false,
    CPI_GraceDays: product?.CPI_GraceDays || 0,
    CPI_EnableManualOverride: product?.CPI_EnableManualOverride || false,
    CPI_EvenORDailyMethod: product?.CPI_EvenORDailyMethod || '',
    CPI_SkipBankValidation: product?.CPI_SkipBankValidation || false,
    CPI_SkipEmailMobileValidation: product?.CPI_SkipEmailMobileValidation || false,
    CPI_RateCategoryEnabled: product?.CPI_RateCategoryEnabled || false,
    CPI_IsTransferAvailable: product?.CPI_IsTransferAvailable || 'No',
    CPI_IncludeInBatchStatement: product?.CPI_IncludeInBatchStatement || 'No',
    CPI_StatementDecision: product?.CPI_StatementDecision || 0,
    CPI_IsSMSF: product?.CPI_IsSMSF || 'No',
  });

  const updateField = useCallback((field: keyof ProductInfoFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  }, []);

  const updateNumberField = useCallback((field: keyof ProductInfoFormData, value: string) => {
    const numValue = parseFloat(value) || 0;
    setFormData(prev => ({ ...prev, [field]: numValue }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!formData.CPI_Description && !formData.CPI_InternalName) {
      Alert.alert('Validation Error', 'Please enter a description or internal name');
      return;
    }

    try {
      setLoading(true);

      if (mode === 'create') {
        await apiService.createProduct(formData);
        Alert.alert('Success', 'Product created successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      } else if (product?.CPI_IDLink_XRP) {
        await apiService.updateProduct(product.CPI_IDLink_XRP, formData);
        Alert.alert('Success', 'Product updated successfully', [
          { text: 'OK', onPress: () => navigation.goBack() }
        ]);
      }
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  }, [formData, mode, product, navigation]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <FormSection title="Basic Information">
          <FormField
            label="Description"
            value={formData.CPI_Description || ''}
            onChangeText={(value) => updateField('CPI_Description', value)}
            placeholder="Enter product description"
          />
          <FormField
            label="Internal Name"
            value={formData.CPI_InternalName || ''}
            onChangeText={(value) => updateField('CPI_InternalName', value)}
            placeholder="Enter internal name"
          />
          <FormField
            label="Product Type"
            value={formData.CPI_ProductType || ''}
            onChangeText={(value) => updateField('CPI_ProductType', value)}
            placeholder="e.g., Loan, Deposit"
          />
          <FormField
            label="Product Class"
            value={formData.CPI_ProductClass || ''}
            onChangeText={(value) => updateField('CPI_ProductClass', value)}
            placeholder="Enter product class"
          />
          <FormField
            label="Brand GUID"
            value={formData.CPI_BrandGUID || ''}
            onChangeText={(value) => updateField('CPI_BrandGUID', value)}
            placeholder="Enter brand GUID"
          />
          <FormField
            label="NCCP"
            value={formData.CPI_NCCP || ''}
            onChangeText={(value) => updateField('CPI_NCCP', value)}
            placeholder="Enter NCCP value"
          />
        </FormSection>

        <FormSection title="Fee Settings">
          <SwitchField
            label="Fee Applicable"
            value={formData.CPI_FeeApplicable || false}
            onValueChange={(value) => updateField('CPI_FeeApplicable', value)}
          />
          <FormField
            label="Fee Amount"
            value={String(formData.CPI_FeeAmount || '')}
            onChangeText={(value) => updateNumberField('CPI_FeeAmount', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Fee Rate"
            value={String(formData.CPI_FeeRate || '')}
            onChangeText={(value) => updateNumberField('CPI_FeeRate', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <SwitchField
            label="Auto Admin Fee Check"
            value={formData.CPI_Auto_AdminFee_check || false}
            onValueChange={(value) => updateField('CPI_Auto_AdminFee_check', value)}
          />
          <FormField
            label="Dishonour Fee Amount"
            value={String(formData.CPI_DishonourFeeAmount || '')}
            onChangeText={(value) => updateNumberField('CPI_DishonourFeeAmount', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <SwitchField
            label="Auto Dishonour Fee Check"
            value={formData.CPI_Auto_DishonourFeeCheck || false}
            onValueChange={(value) => updateField('CPI_Auto_DishonourFeeCheck', value)}
          />
          <FormField
            label="Prac Fee Percentage"
            value={String(formData.CPI_PracFeePercentage || '')}
            onChangeText={(value) => updateNumberField('CPI_PracFeePercentage', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <SwitchField
            label="Bulk Admin Fee"
            value={formData.CPI_BulkAdminFee || false}
            onValueChange={(value) => updateField('CPI_BulkAdminFee', value)}
          />
        </FormSection>

        <FormSection title="Interest Settings">
          <FormField
            label="Interest Balance Type"
            value={formData.CPI_Interest_BalanceType || ''}
            onChangeText={(value) => updateField('CPI_Interest_BalanceType', value)}
            placeholder="Enter balance type"
          />
          <FormField
            label="Default Interest Balance Type"
            value={formData.CPI_DefaultInterest_BalanceType || ''}
            onChangeText={(value) => updateField('CPI_DefaultInterest_BalanceType', value)}
            placeholder="Enter default balance type"
          />
          <FormField
            label="Default Interest Margin"
            value={String(formData.CPI_DefaultInterestMargin || '')}
            onChangeText={(value) => updateNumberField('CPI_DefaultInterestMargin', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Interest Charge Method"
            value={formData.CPI_InterestChargemethod || ''}
            onChangeText={(value) => updateField('CPI_InterestChargemethod', value)}
            placeholder="Enter charge method"
          />
          <FormField
            label="Interest Frequency"
            value={formData.CPI_InterestFrequency || ''}
            onChangeText={(value) => updateField('CPI_InterestFrequency', value)}
            placeholder="e.g., Monthly, Weekly"
          />
          <FormField
            label="Auto Interest Adjustment"
            value={formData.CPI_Auto_InterestAdj || ''}
            onChangeText={(value) => updateField('CPI_Auto_InterestAdj', value)}
            placeholder="Enter auto adjustment"
          />
          <SwitchField
            label="Interest Free"
            value={formData.CPI_IsInterestFree || false}
            onValueChange={(value) => updateField('CPI_IsInterestFree', value)}
          />
          <FormField
            label="Rate Display Rounding"
            value={String(formData.CPI_InterestRateDisplayRounding || '')}
            onChangeText={(value) => updateNumberField('CPI_InterestRateDisplayRounding', value)}
            placeholder="2"
            keyboardType="numeric"
          />
        </FormSection>

        <FormSection title="Redraw Settings">
          <FormField
            label="Is Redraw"
            value={formData.CPI_IsRedraw || ''}
            onChangeText={(value) => updateField('CPI_IsRedraw', value)}
            placeholder="Yes/No"
          />
          <FormField
            label="Min Redraw"
            value={String(formData.CPI_IsMinRedraw || '')}
            onChangeText={(value) => updateNumberField('CPI_IsMinRedraw', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Redraw Daily Limit"
            value={String(formData.CPI_RedrawDailyLimit || '')}
            onChangeText={(value) => updateNumberField('CPI_RedrawDailyLimit', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <SwitchField
            label="Redraw Fee Applicable"
            value={formData.CPI_Redrawfeeapplicable || false}
            onValueChange={(value) => updateField('CPI_Redrawfeeapplicable', value)}
          />
          <FormField
            label="Redraw Fee Amount"
            value={String(formData.CPI_Redrawfeeamount || '')}
            onChangeText={(value) => updateNumberField('CPI_Redrawfeeamount', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Min Manual Redraw Amount"
            value={String(formData.CPI_MinManualRedrawAmount || '')}
            onChangeText={(value) => updateNumberField('CPI_MinManualRedrawAmount', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Redraw Calc"
            value={formData.CPI_RedrawCalc || ''}
            onChangeText={(value) => updateField('CPI_RedrawCalc', value)}
            placeholder="Enter redraw calc method"
          />
        </FormSection>

        <FormSection title="Offset Settings">
          <FormField
            label="Offset Available"
            value={formData.CPI_OffsetAvailable || ''}
            onChangeText={(value) => updateField('CPI_OffsetAvailable', value)}
            placeholder="Yes/No"
          />
          <FormField
            label="Offset Value"
            value={String(formData.CPI_Offsetvalue || '')}
            onChangeText={(value) => updateNumberField('CPI_Offsetvalue', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <FormField
            label="Offset Threshold"
            value={String(formData.CPI_OffsetThreshold || '')}
            onChangeText={(value) => updateNumberField('CPI_OffsetThreshold', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        </FormSection>

        <FormSection title="Payment Settings">
          <FormField
            label="Payment Balance Type"
            value={formData.CPI_xPmt_BalanceType || ''}
            onChangeText={(value) => updateField('CPI_xPmt_BalanceType', value)}
            placeholder="Enter balance type"
          />
          <SwitchField
            label="Update Payment Amount"
            value={formData.CPI_UpdatePaymentAmount || false}
            onValueChange={(value) => updateField('CPI_UpdatePaymentAmount', value)}
          />
          <SwitchField
            label="Recalculate Payment"
            value={formData.CPI_RecalculatePayment || false}
            onValueChange={(value) => updateField('CPI_RecalculatePayment', value)}
          />
          <SwitchField
            label="Structured Payment"
            value={formData.CPI_StructuredPayment || false}
            onValueChange={(value) => updateField('CPI_StructuredPayment', value)}
          />
          <FormField
            label="IO Repayment Percent"
            value={String(formData.CPI_IORepaymentPercent || '')}
            onChangeText={(value) => updateNumberField('CPI_IORepaymentPercent', value)}
            placeholder="0"
            keyboardType="numeric"
          />
          <FormField
            label="Prepayment Limit"
            value={String(formData.CPI_PrepaymentLimit || '')}
            onChangeText={(value) => updateNumberField('CPI_PrepaymentLimit', value)}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        </FormSection>

        <FormSection title="Email Settings">
          <FormField
            label="From Email"
            value={formData.CPI_FromEmail || ''}
            onChangeText={(value) => updateField('CPI_FromEmail', value)}
            placeholder="email@example.com"
            keyboardType="email-address"
          />
          <FormField
            label="Email Subject"
            value={formData.CPI_EmailSubject || ''}
            onChangeText={(value) => updateField('CPI_EmailSubject', value)}
            placeholder="Enter email subject"
          />
          <FormField
            label="Email Body"
            value={formData.CPI_EmailBody || ''}
            onChangeText={(value) => updateField('CPI_EmailBody', value)}
            placeholder="Enter email body"
            multiline
          />
          <SwitchField
            label="No Print Email"
            value={formData.CPI_NoPrintEmail || false}
            onValueChange={(value) => updateField('CPI_NoPrintEmail', value)}
          />
        </FormSection>

        <FormSection title="Additional Settings">
          <FormField
            label="Grace Days"
            value={String(formData.CPI_GraceDays || '')}
            onChangeText={(value) => updateNumberField('CPI_GraceDays', value)}
            placeholder="0"
            keyboardType="numeric"
          />
          <SwitchField
            label="Enable Manual Override"
            value={formData.CPI_EnableManualOverride || false}
            onValueChange={(value) => updateField('CPI_EnableManualOverride', value)}
          />
          <FormField
            label="Even or Daily Method"
            value={formData.CPI_EvenORDailyMethod || ''}
            onChangeText={(value) => updateField('CPI_EvenORDailyMethod', value)}
            placeholder="Enter method"
          />
          <SwitchField
            label="Skip Bank Validation"
            value={formData.CPI_SkipBankValidation || false}
            onValueChange={(value) => updateField('CPI_SkipBankValidation', value)}
          />
          <SwitchField
            label="Skip Email/Mobile Validation"
            value={formData.CPI_SkipEmailMobileValidation || false}
            onValueChange={(value) => updateField('CPI_SkipEmailMobileValidation', value)}
          />
          <SwitchField
            label="Rate Category Enabled"
            value={formData.CPI_RateCategoryEnabled || false}
            onValueChange={(value) => updateField('CPI_RateCategoryEnabled', value)}
          />
          <FormField
            label="Is Transfer Available"
            value={formData.CPI_IsTransferAvailable || ''}
            onChangeText={(value) => updateField('CPI_IsTransferAvailable', value)}
            placeholder="Yes/No"
          />
          <FormField
            label="Include In Batch Statement"
            value={formData.CPI_IncludeInBatchStatement || ''}
            onChangeText={(value) => updateField('CPI_IncludeInBatchStatement', value)}
            placeholder="Yes/No"
          />
          <FormField
            label="Statement Decision"
            value={String(formData.CPI_StatementDecision || '')}
            onChangeText={(value) => updateNumberField('CPI_StatementDecision', value)}
            placeholder="0"
            keyboardType="numeric"
          />
          <FormField
            label="Is SMSF"
            value={formData.CPI_IsSMSF || ''}
            onChangeText={(value) => updateField('CPI_IsSMSF', value)}
            placeholder="Yes/No"
          />
        </FormSection>

        <View style={styles.spacer} />
      </ScrollView>

      <View style={styles.actionBar}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => navigation.goBack()}
          disabled={loading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.saveButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.saveButtonText}>
              {mode === 'create' ? 'Create' : 'Save'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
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
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 8,
  },
  fieldContainer: {
    marginBottom: 15,
  },
  fieldLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  multilineInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  switchLabel: {
    fontSize: 14,
    color: '#333',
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
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: 'bold',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ProductFormScreen;
