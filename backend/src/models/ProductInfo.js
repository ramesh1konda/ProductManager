const { sql, getPool } = require('../config/database');

const TABLE_NAME = 'AMAL_Control_ProductInfo';

const ProductInfo = {
  /**
   * Get all product info records with pagination
   */
  async getAll(page = 1, limit = 50, search = '') {
    const pool = await getPool();
    const offset = (page - 1) * limit;

    let query = `
      SELECT * FROM ${TABLE_NAME}
      ${search ? `WHERE CPI_Description LIKE @search OR CPI_InternalName LIKE @search OR CPI_ProductType LIKE @search` : ''}
      ORDER BY CPI_ID DESC
      OFFSET @offset ROWS FETCH NEXT @limit ROWS ONLY
    `;

    let countQuery = `
      SELECT COUNT(*) as total FROM ${TABLE_NAME}
      ${search ? `WHERE CPI_Description LIKE @search OR CPI_InternalName LIKE @search OR CPI_ProductType LIKE @search` : ''}
    `;

    const request = pool.request()
      .input('offset', sql.Int, offset)
      .input('limit', sql.Int, limit);

    if (search) {
      request.input('search', sql.NVarChar, `%${search}%`);
    }

    const [result, countResult] = await Promise.all([
      request.query(query),
      pool.request()
        .input('search', sql.NVarChar, `%${search}%`)
        .query(countQuery)
    ]);

    return {
      data: result.recordset,
      pagination: {
        page,
        limit,
        total: countResult.recordset[0].total,
        totalPages: Math.ceil(countResult.recordset[0].total / limit)
      }
    };
  },

  /**
   * Get a single product info by ID
   */
  async getById(idLinkXrp) {
    const pool = await getPool();
    const result = await pool.request()
      .input('idLinkXrp', sql.VarChar(40), idLinkXrp)
      .query(`SELECT * FROM ${TABLE_NAME} WHERE CPI_IDLink_XRP = @idLinkXrp`);

    return result.recordset[0] || null;
  },

  /**
   * Get a single product info by CPI_ID
   */
  async getByAutoId(cpiId) {
    const pool = await getPool();
    const result = await pool.request()
      .input('cpiId', sql.Int, cpiId)
      .query(`SELECT * FROM ${TABLE_NAME} WHERE CPI_ID = @cpiId`);

    return result.recordset[0] || null;
  },

  /**
   * Create a new product info record
   */
  async create(data) {
    const pool = await getPool();
    const request = pool.request();

    // Add all input parameters
    request.input('CPI_IDLink_XRP', sql.VarChar(40), data.CPI_IDLink_XRP);
    request.input('CPI_FeeApplicable', sql.Bit, data.CPI_FeeApplicable);
    request.input('CPI_ProductType', sql.VarChar(50), data.CPI_ProductType);
    request.input('CPI_IsRedraw', sql.VarChar(50), data.CPI_IsRedraw);
    request.input('CPI_xPmt_BalanceType', sql.VarChar(50), data.CPI_xPmt_BalanceType);
    request.input('CPI_Auto_InterestAdj', sql.VarChar(50), data.CPI_Auto_InterestAdj);
    request.input('CPI_Idlink_Xrr', sql.VarChar(50), data.CPI_Idlink_Xrr);
    request.input('CPI_Idlink_Xdt', sql.VarChar(50), data.CPI_Idlink_Xdt);
    request.input('CPI_Idlink_Frequency', sql.VarChar(50), data.CPI_Idlink_Frequency);
    request.input('CPI_Interest_BalanceType', sql.VarChar(50), data.CPI_Interest_BalanceType);
    request.input('CPI_DefaultInterest_BalanceType', sql.VarChar(50), data.CPI_DefaultInterest_BalanceType);
    request.input('CPI_FromEmail', sql.VarChar(50), data.CPI_FromEmail);
    request.input('CPI_EmailBody', sql.Text, data.CPI_EmailBody);
    request.input('CPI_EmailSubject', sql.VarChar(512), data.CPI_EmailSubject);
    request.input('CPI_Idlink_Xrrm', sql.VarChar(50), data.CPI_Idlink_Xrrm);
    request.input('CPI_Idlink_Xrr_NoTran', sql.VarChar(50), data.CPI_Idlink_Xrr_NoTran);
    request.input('CPI_IsMinRedraw', sql.Decimal(18, 2), data.CPI_IsMinRedraw);
    request.input('CPI_OffsetAvailable', sql.VarChar(50), data.CPI_OffsetAvailable);
    request.input('CPI_DefaultInterestMargin', sql.Decimal(18, 2), data.CPI_DefaultInterestMargin);
    request.input('CPI_FeeAmount', sql.Decimal(18, 2), data.CPI_FeeAmount);
    request.input('CPI_NCCP', sql.VarChar(50), data.CPI_NCCP);
    request.input('CPI_FeeTransactionTypeGUID', sql.VarChar(40), data.CPI_FeeTransactionTypeGUID);
    request.input('CPI_Auto_AdminFee_check', sql.Bit, data.CPI_Auto_AdminFee_check);
    request.input('CPI_IdLink_Repayment', sql.VarChar(50), data.CPI_IdLink_Repayment);
    request.input('CPI_IdLink_Interest', sql.VarChar(50), data.CPI_IdLink_Interest);
    request.input('CPI_IdLink_InstalmentDue', sql.VarChar(50), data.CPI_IdLink_InstalmentDue);
    request.input('CPI_Idlink_GstCharge', sql.VarChar(50), data.CPI_Idlink_GstCharge);
    request.input('CPI_Idlink_GstPayment', sql.VarChar(50), data.CPI_Idlink_GstPayment);
    request.input('CPI_FeeRate', sql.Float, data.CPI_FeeRate);
    request.input('CPI_Auto_DishonourFeeCheck', sql.Bit, data.CPI_Auto_DishonourFeeCheck);
    request.input('CPI_BrandGUID', sql.VarChar(40), data.CPI_BrandGUID);
    request.input('CPI_Description', sql.NVarChar(500), data.CPI_Description);
    request.input('CPI_Idlink_Offset', sql.VarChar(40), data.CPI_Idlink_Offset);
    request.input('CPI_HigherRateFlag', sql.VarChar(sql.MAX), data.CPI_HigherRateFlag);
    request.input('CPI_EnableManualOverride', sql.Bit, data.CPI_EnableManualOverride);
    request.input('CPI_EvenORDailyMethod', sql.VarChar(50), data.CPI_EvenORDailyMethod);
    request.input('CPI_DishonourFeeAmount', sql.Decimal(18, 2), data.CPI_DishonourFeeAmount);
    request.input('CPI_AdminFeeEvenCalc', sql.Bit, data.CPI_AdminFeeEvenCalc);
    request.input('CPI_UpdatePaymentAmount', sql.Bit, data.CPI_UpdatePaymentAmount);
    request.input('CPI_InterestChargemethod', sql.VarChar(50), data.CPI_InterestChargemethod);
    request.input('CPI_RecalculatePayment', sql.Bit, data.CPI_RecalculatePayment);
    request.input('CPI_DefaultInterestCollection', sql.VarChar(50), data.CPI_DefaultInterestCollection);
    request.input('CPI_MappedPandIProduct', sql.VarChar(40), data.CPI_MappedPandIProduct);
    request.input('CPI_InternalName', sql.VarChar(40), data.CPI_InternalName);
    request.input('CPI_BulkAdminFee', sql.Bit, data.CPI_BulkAdminFee);
    request.input('CPI_BulkAdminFeeTranGUID', sql.VarChar(50), data.CPI_BulkAdminFeeTranGUID);
    request.input('CPI_PracFeePercentage', sql.Decimal(18, 2), data.CPI_PracFeePercentage);
    request.input('CPI_RedrawDailyLimit', sql.Decimal(18, 2), data.CPI_RedrawDailyLimit);
    request.input('CPI_Redrawfeeapplicable', sql.Bit, data.CPI_Redrawfeeapplicable);
    request.input('CPI_Redrawfeeamount', sql.Decimal(18, 2), data.CPI_Redrawfeeamount);
    request.input('CPI_PrepaymentLimit', sql.Decimal(18, 2), data.CPI_PrepaymentLimit);
    request.input('CPI_MinManualRedrawAmount', sql.Decimal(18, 2), data.CPI_MinManualRedrawAmount);
    request.input('CPI_xChange_BorrowerAccess', sql.Bit, data.CPI_xChange_BorrowerAccess);
    request.input('CPI_Idlink_Dishonour_Xtkm', sql.VarChar(40), data.CPI_Idlink_Dishonour_Xtkm);
    request.input('CPI_Idlink_Admin_Xtkm', sql.VarChar(40), data.CPI_Idlink_Admin_Xtkm);
    request.input('CPI_WelcomeLetterTask_Required', sql.VarChar(50), data.CPI_WelcomeLetterTask_Required);
    request.input('CPI_MaturityDate_OverRide', sql.VarChar(50), data.CPI_MaturityDate_OverRide);
    request.input('CPI_DefaultInterestChargeMethod', sql.VarChar(50), data.CPI_DefaultInterestChargeMethod);
    request.input('CPI_ArrearsAgeing_BalanceType', sql.VarChar(50), data.CPI_ArrearsAgeing_BalanceType);
    request.input('CPI_GraceDays', sql.Int, data.CPI_GraceDays);
    request.input('CPI_SkipBankValidation', sql.Bit, data.CPI_SkipBankValidation);
    request.input('CPI_RateCategoryEnabled', sql.Bit, data.CPI_RateCategoryEnabled);
    request.input('CPI_UndrawnLineFeeMethod', sql.VarChar(100), data.CPI_UndrawnLineFeeMethod);
    request.input('CPI_SkipEmailMobileValidation', sql.Bit, data.CPI_SkipEmailMobileValidation);
    request.input('CPI_WelcomeLetterTask_Days', sql.Int, data.CPI_WelcomeLetterTask_Days);
    request.input('CPI_WelcomeLetterTask_ExecutionMethod', sql.VarChar(50), data.CPI_WelcomeLetterTask_ExecutionMethod);
    request.input('CPI_ForceDefaultInterest_BalanceType', sql.VarChar(40), data.CPI_ForceDefaultInterest_BalanceType);
    request.input('CPI_Idlink_DefaultInterest', sql.VarChar(40), data.CPI_Idlink_DefaultInterest);
    request.input('CPI_Idlink_InterestAdjCR', sql.VarChar(40), data.CPI_Idlink_InterestAdjCR);
    request.input('CPI_Idlink_InterestAdjDR', sql.VarChar(40), data.CPI_Idlink_InterestAdjDR);
    request.input('CPI_Idlink_ReprocessWaterfall', sql.VarChar(40), data.CPI_Idlink_ReprocessWaterfall);
    request.input('CPI_Trigger_DefaultInterest', sql.VarChar(100), data.CPI_Trigger_DefaultInterest);
    request.input('CPI_InterestFrequency', sql.VarChar(255), data.CPI_InterestFrequency);
    request.input('CPI_Offsetvalue', sql.Decimal(18, 2), data.CPI_Offsetvalue);
    request.input('CPI_OffsetThreshold', sql.Decimal(18, 2), data.CPI_OffsetThreshold);
    request.input('CPI_IsTransferAvailable', sql.VarChar(50), data.CPI_IsTransferAvailable);
    request.input('CPI_Idlink_Prepaid', sql.VarChar(40), data.CPI_Idlink_Prepaid);
    request.input('CPI_Idlink_Retention', sql.VarChar(40), data.CPI_Idlink_Retention);
    request.input('CPI_Idlink_Deposit', sql.VarChar(40), data.CPI_Idlink_Deposit);
    request.input('CPI_Idlink_Withdraw', sql.VarChar(40), data.CPI_Idlink_Withdraw);
    request.input('CPI_RedrawCalc', sql.VarChar(50), data.CPI_RedrawCalc);
    request.input('CPI_IncludeInBatchStatement', sql.VarChar(100), data.CPI_IncludeInBatchStatement || 'No');
    request.input('CPI_FacilityWaterfall', sql.VarChar(40), data.CPI_FacilityWaterfall);
    request.input('CPI_OffSystemBSB', sql.VarChar(20), data.CPI_OffSystemBSB);
    request.input('CPI_Idlink_RepaymentBpay', sql.VarChar(40), data.CPI_Idlink_RepaymentBpay);
    request.input('CPI_InterestRateDisplayRounding', sql.Int, data.CPI_InterestRateDisplayRounding || 2);
    request.input('CPI_StructuredPayment', sql.Bit, data.CPI_StructuredPayment);
    request.input('CPI_IsInterestFree', sql.Bit, data.CPI_IsInterestFree);
    request.input('CPI_FinancialYearPeriod', sql.VarChar(40), data.CPI_FinancialYearPeriod);
    request.input('CPI_IsRateApIAvailable', sql.NChar(50), data.CPI_IsRateApIAvailable);
    request.input('CPI_ProductClass', sql.VarChar(50), data.CPI_ProductClass);
    request.input('CPI_IORepaymentPercent', sql.TinyInt, data.CPI_IORepaymentPercent || 0);
    request.input('CPI_Idlink_CollectionXLK', sql.VarChar(40), data.CPI_Idlink_CollectionXLK);
    request.input('CPI_IsAssociarionSyncOff', sql.Bit, data.CPI_IsAssociarionSyncOff || false);
    request.input('CPI_ResetDefaultInterestAccruals', sql.Bit, data.CPI_ResetDefaultInterestAccruals);
    request.input('CPI_Idlink_DefaultInterestAdjCR', sql.VarChar(40), data.CPI_Idlink_DefaultInterestAdjCR);
    request.input('CPI_Idlink_DefaultInterestAdjDR', sql.VarChar(40), data.CPI_Idlink_DefaultInterestAdjDR);
    request.input('CPI_Auto_DefaultInterestAdj', sql.VarChar(5), data.CPI_Auto_DefaultInterestAdj);
    request.input('CPI_FloatingMarginAdj', sql.VarChar(5), data.CPI_FloatingMarginAdj);
    request.input('CPI_IsSMSF', sql.VarChar(5), data.CPI_IsSMSF);
    request.input('CPI_NoPrintEmail', sql.Bit, data.CPI_NoPrintEmail || false);
    request.input('CPI_StatementDecision', sql.Int, data.CPI_StatementDecision || 0);

    const query = `
      INSERT INTO ${TABLE_NAME} (
        CPI_IDLink_XRP, CPI_FeeApplicable, CPI_ProductType, CPI_IsRedraw, CPI_xPmt_BalanceType,
        CPI_Auto_InterestAdj, CPI_Idlink_Xrr, CPI_Idlink_Xdt, CPI_Idlink_Frequency,
        CPI_Interest_BalanceType, CPI_DefaultInterest_BalanceType, CPI_FromEmail, CPI_EmailBody,
        CPI_EmailSubject, CPI_Idlink_Xrrm, CPI_Idlink_Xrr_NoTran, CPI_IsMinRedraw,
        CPI_OffsetAvailable, CPI_DefaultInterestMargin, CPI_FeeAmount, CPI_NCCP,
        CPI_FeeTransactionTypeGUID, CPI_Auto_AdminFee_check, CPI_IdLink_Repayment,
        CPI_IdLink_Interest, CPI_IdLink_InstalmentDue, CPI_Idlink_GstCharge, CPI_Idlink_GstPayment,
        CPI_FeeRate, CPI_Auto_DishonourFeeCheck, CPI_BrandGUID, CPI_Description, CPI_Idlink_Offset,
        CPI_HigherRateFlag, CPI_EnableManualOverride, CPI_EvenORDailyMethod, CPI_DishonourFeeAmount,
        CPI_AdminFeeEvenCalc, CPI_UpdatePaymentAmount, CPI_InterestChargemethod, CPI_RecalculatePayment,
        CPI_DefaultInterestCollection, CPI_MappedPandIProduct, CPI_InternalName, CPI_BulkAdminFee,
        CPI_BulkAdminFeeTranGUID, CPI_PracFeePercentage, CPI_RedrawDailyLimit, CPI_Redrawfeeapplicable,
        CPI_Redrawfeeamount, CPI_PrepaymentLimit, CPI_MinManualRedrawAmount, CPI_xChange_BorrowerAccess,
        CPI_Idlink_Dishonour_Xtkm, CPI_Idlink_Admin_Xtkm, CPI_WelcomeLetterTask_Required,
        CPI_MaturityDate_OverRide, CPI_DefaultInterestChargeMethod, CPI_ArrearsAgeing_BalanceType,
        CPI_GraceDays, CPI_SkipBankValidation, CPI_RateCategoryEnabled, CPI_UndrawnLineFeeMethod,
        CPI_SkipEmailMobileValidation, CPI_WelcomeLetterTask_Days, CPI_WelcomeLetterTask_ExecutionMethod,
        CPI_ForceDefaultInterest_BalanceType, CPI_Idlink_DefaultInterest, CPI_Idlink_InterestAdjCR,
        CPI_Idlink_InterestAdjDR, CPI_Idlink_ReprocessWaterfall, CPI_Trigger_DefaultInterest,
        CPI_InterestFrequency, CPI_Offsetvalue, CPI_OffsetThreshold, CPI_IsTransferAvailable,
        CPI_Idlink_Prepaid, CPI_Idlink_Retention, CPI_Idlink_Deposit, CPI_Idlink_Withdraw,
        CPI_RedrawCalc, CPI_IncludeInBatchStatement, CPI_FacilityWaterfall, CPI_OffSystemBSB,
        CPI_Idlink_RepaymentBpay, CPI_InterestRateDisplayRounding, CPI_StructuredPayment,
        CPI_IsInterestFree, CPI_FinancialYearPeriod, CPI_IsRateApIAvailable, CPI_ProductClass,
        CPI_IORepaymentPercent, CPI_Idlink_CollectionXLK, CPI_IsAssociarionSyncOff,
        CPI_ResetDefaultInterestAccruals, CPI_Idlink_DefaultInterestAdjCR, CPI_Idlink_DefaultInterestAdjDR,
        CPI_Auto_DefaultInterestAdj, CPI_FloatingMarginAdj, CPI_IsSMSF, CPI_NoPrintEmail, CPI_StatementDecision
      ) OUTPUT INSERTED.*
      VALUES (
        @CPI_IDLink_XRP, @CPI_FeeApplicable, @CPI_ProductType, @CPI_IsRedraw, @CPI_xPmt_BalanceType,
        @CPI_Auto_InterestAdj, @CPI_Idlink_Xrr, @CPI_Idlink_Xdt, @CPI_Idlink_Frequency,
        @CPI_Interest_BalanceType, @CPI_DefaultInterest_BalanceType, @CPI_FromEmail, @CPI_EmailBody,
        @CPI_EmailSubject, @CPI_Idlink_Xrrm, @CPI_Idlink_Xrr_NoTran, @CPI_IsMinRedraw,
        @CPI_OffsetAvailable, @CPI_DefaultInterestMargin, @CPI_FeeAmount, @CPI_NCCP,
        @CPI_FeeTransactionTypeGUID, @CPI_Auto_AdminFee_check, @CPI_IdLink_Repayment,
        @CPI_IdLink_Interest, @CPI_IdLink_InstalmentDue, @CPI_Idlink_GstCharge, @CPI_Idlink_GstPayment,
        @CPI_FeeRate, @CPI_Auto_DishonourFeeCheck, @CPI_BrandGUID, @CPI_Description, @CPI_Idlink_Offset,
        @CPI_HigherRateFlag, @CPI_EnableManualOverride, @CPI_EvenORDailyMethod, @CPI_DishonourFeeAmount,
        @CPI_AdminFeeEvenCalc, @CPI_UpdatePaymentAmount, @CPI_InterestChargemethod, @CPI_RecalculatePayment,
        @CPI_DefaultInterestCollection, @CPI_MappedPandIProduct, @CPI_InternalName, @CPI_BulkAdminFee,
        @CPI_BulkAdminFeeTranGUID, @CPI_PracFeePercentage, @CPI_RedrawDailyLimit, @CPI_Redrawfeeapplicable,
        @CPI_Redrawfeeamount, @CPI_PrepaymentLimit, @CPI_MinManualRedrawAmount, @CPI_xChange_BorrowerAccess,
        @CPI_Idlink_Dishonour_Xtkm, @CPI_Idlink_Admin_Xtkm, @CPI_WelcomeLetterTask_Required,
        @CPI_MaturityDate_OverRide, @CPI_DefaultInterestChargeMethod, @CPI_ArrearsAgeing_BalanceType,
        @CPI_GraceDays, @CPI_SkipBankValidation, @CPI_RateCategoryEnabled, @CPI_UndrawnLineFeeMethod,
        @CPI_SkipEmailMobileValidation, @CPI_WelcomeLetterTask_Days, @CPI_WelcomeLetterTask_ExecutionMethod,
        @CPI_ForceDefaultInterest_BalanceType, @CPI_Idlink_DefaultInterest, @CPI_Idlink_InterestAdjCR,
        @CPI_Idlink_InterestAdjDR, @CPI_Idlink_ReprocessWaterfall, @CPI_Trigger_DefaultInterest,
        @CPI_InterestFrequency, @CPI_Offsetvalue, @CPI_OffsetThreshold, @CPI_IsTransferAvailable,
        @CPI_Idlink_Prepaid, @CPI_Idlink_Retention, @CPI_Idlink_Deposit, @CPI_Idlink_Withdraw,
        @CPI_RedrawCalc, @CPI_IncludeInBatchStatement, @CPI_FacilityWaterfall, @CPI_OffSystemBSB,
        @CPI_Idlink_RepaymentBpay, @CPI_InterestRateDisplayRounding, @CPI_StructuredPayment,
        @CPI_IsInterestFree, @CPI_FinancialYearPeriod, @CPI_IsRateApIAvailable, @CPI_ProductClass,
        @CPI_IORepaymentPercent, @CPI_Idlink_CollectionXLK, @CPI_IsAssociarionSyncOff,
        @CPI_ResetDefaultInterestAccruals, @CPI_Idlink_DefaultInterestAdjCR, @CPI_Idlink_DefaultInterestAdjDR,
        @CPI_Auto_DefaultInterestAdj, @CPI_FloatingMarginAdj, @CPI_IsSMSF, @CPI_NoPrintEmail, @CPI_StatementDecision
      )
    `;

    const result = await request.query(query);
    return result.recordset[0];
  },

  /**
   * Update an existing product info record
   */
  async update(idLinkXrp, data) {
    const pool = await getPool();
    const request = pool.request();

    request.input('CPI_IDLink_XRP', sql.VarChar(40), idLinkXrp);
    request.input('CPI_FeeApplicable', sql.Bit, data.CPI_FeeApplicable);
    request.input('CPI_ProductType', sql.VarChar(50), data.CPI_ProductType);
    request.input('CPI_IsRedraw', sql.VarChar(50), data.CPI_IsRedraw);
    request.input('CPI_xPmt_BalanceType', sql.VarChar(50), data.CPI_xPmt_BalanceType);
    request.input('CPI_Auto_InterestAdj', sql.VarChar(50), data.CPI_Auto_InterestAdj);
    request.input('CPI_Idlink_Xrr', sql.VarChar(50), data.CPI_Idlink_Xrr);
    request.input('CPI_Idlink_Xdt', sql.VarChar(50), data.CPI_Idlink_Xdt);
    request.input('CPI_Idlink_Frequency', sql.VarChar(50), data.CPI_Idlink_Frequency);
    request.input('CPI_Interest_BalanceType', sql.VarChar(50), data.CPI_Interest_BalanceType);
    request.input('CPI_DefaultInterest_BalanceType', sql.VarChar(50), data.CPI_DefaultInterest_BalanceType);
    request.input('CPI_FromEmail', sql.VarChar(50), data.CPI_FromEmail);
    request.input('CPI_EmailBody', sql.Text, data.CPI_EmailBody);
    request.input('CPI_EmailSubject', sql.VarChar(512), data.CPI_EmailSubject);
    request.input('CPI_Idlink_Xrrm', sql.VarChar(50), data.CPI_Idlink_Xrrm);
    request.input('CPI_Idlink_Xrr_NoTran', sql.VarChar(50), data.CPI_Idlink_Xrr_NoTran);
    request.input('CPI_IsMinRedraw', sql.Decimal(18, 2), data.CPI_IsMinRedraw);
    request.input('CPI_OffsetAvailable', sql.VarChar(50), data.CPI_OffsetAvailable);
    request.input('CPI_DefaultInterestMargin', sql.Decimal(18, 2), data.CPI_DefaultInterestMargin);
    request.input('CPI_FeeAmount', sql.Decimal(18, 2), data.CPI_FeeAmount);
    request.input('CPI_NCCP', sql.VarChar(50), data.CPI_NCCP);
    request.input('CPI_FeeTransactionTypeGUID', sql.VarChar(40), data.CPI_FeeTransactionTypeGUID);
    request.input('CPI_Auto_AdminFee_check', sql.Bit, data.CPI_Auto_AdminFee_check);
    request.input('CPI_IdLink_Repayment', sql.VarChar(50), data.CPI_IdLink_Repayment);
    request.input('CPI_IdLink_Interest', sql.VarChar(50), data.CPI_IdLink_Interest);
    request.input('CPI_IdLink_InstalmentDue', sql.VarChar(50), data.CPI_IdLink_InstalmentDue);
    request.input('CPI_Idlink_GstCharge', sql.VarChar(50), data.CPI_Idlink_GstCharge);
    request.input('CPI_Idlink_GstPayment', sql.VarChar(50), data.CPI_Idlink_GstPayment);
    request.input('CPI_FeeRate', sql.Float, data.CPI_FeeRate);
    request.input('CPI_Auto_DishonourFeeCheck', sql.Bit, data.CPI_Auto_DishonourFeeCheck);
    request.input('CPI_BrandGUID', sql.VarChar(40), data.CPI_BrandGUID);
    request.input('CPI_Description', sql.NVarChar(500), data.CPI_Description);
    request.input('CPI_Idlink_Offset', sql.VarChar(40), data.CPI_Idlink_Offset);
    request.input('CPI_HigherRateFlag', sql.VarChar(sql.MAX), data.CPI_HigherRateFlag);
    request.input('CPI_EnableManualOverride', sql.Bit, data.CPI_EnableManualOverride);
    request.input('CPI_EvenORDailyMethod', sql.VarChar(50), data.CPI_EvenORDailyMethod);
    request.input('CPI_DishonourFeeAmount', sql.Decimal(18, 2), data.CPI_DishonourFeeAmount);
    request.input('CPI_AdminFeeEvenCalc', sql.Bit, data.CPI_AdminFeeEvenCalc);
    request.input('CPI_UpdatePaymentAmount', sql.Bit, data.CPI_UpdatePaymentAmount);
    request.input('CPI_InterestChargemethod', sql.VarChar(50), data.CPI_InterestChargemethod);
    request.input('CPI_RecalculatePayment', sql.Bit, data.CPI_RecalculatePayment);
    request.input('CPI_DefaultInterestCollection', sql.VarChar(50), data.CPI_DefaultInterestCollection);
    request.input('CPI_MappedPandIProduct', sql.VarChar(40), data.CPI_MappedPandIProduct);
    request.input('CPI_InternalName', sql.VarChar(40), data.CPI_InternalName);
    request.input('CPI_BulkAdminFee', sql.Bit, data.CPI_BulkAdminFee);
    request.input('CPI_BulkAdminFeeTranGUID', sql.VarChar(50), data.CPI_BulkAdminFeeTranGUID);
    request.input('CPI_PracFeePercentage', sql.Decimal(18, 2), data.CPI_PracFeePercentage);
    request.input('CPI_RedrawDailyLimit', sql.Decimal(18, 2), data.CPI_RedrawDailyLimit);
    request.input('CPI_Redrawfeeapplicable', sql.Bit, data.CPI_Redrawfeeapplicable);
    request.input('CPI_Redrawfeeamount', sql.Decimal(18, 2), data.CPI_Redrawfeeamount);
    request.input('CPI_PrepaymentLimit', sql.Decimal(18, 2), data.CPI_PrepaymentLimit);
    request.input('CPI_MinManualRedrawAmount', sql.Decimal(18, 2), data.CPI_MinManualRedrawAmount);
    request.input('CPI_xChange_BorrowerAccess', sql.Bit, data.CPI_xChange_BorrowerAccess);
    request.input('CPI_Idlink_Dishonour_Xtkm', sql.VarChar(40), data.CPI_Idlink_Dishonour_Xtkm);
    request.input('CPI_Idlink_Admin_Xtkm', sql.VarChar(40), data.CPI_Idlink_Admin_Xtkm);
    request.input('CPI_WelcomeLetterTask_Required', sql.VarChar(50), data.CPI_WelcomeLetterTask_Required);
    request.input('CPI_MaturityDate_OverRide', sql.VarChar(50), data.CPI_MaturityDate_OverRide);
    request.input('CPI_DefaultInterestChargeMethod', sql.VarChar(50), data.CPI_DefaultInterestChargeMethod);
    request.input('CPI_ArrearsAgeing_BalanceType', sql.VarChar(50), data.CPI_ArrearsAgeing_BalanceType);
    request.input('CPI_GraceDays', sql.Int, data.CPI_GraceDays);
    request.input('CPI_SkipBankValidation', sql.Bit, data.CPI_SkipBankValidation);
    request.input('CPI_RateCategoryEnabled', sql.Bit, data.CPI_RateCategoryEnabled);
    request.input('CPI_UndrawnLineFeeMethod', sql.VarChar(100), data.CPI_UndrawnLineFeeMethod);
    request.input('CPI_SkipEmailMobileValidation', sql.Bit, data.CPI_SkipEmailMobileValidation);
    request.input('CPI_WelcomeLetterTask_Days', sql.Int, data.CPI_WelcomeLetterTask_Days);
    request.input('CPI_WelcomeLetterTask_ExecutionMethod', sql.VarChar(50), data.CPI_WelcomeLetterTask_ExecutionMethod);
    request.input('CPI_ForceDefaultInterest_BalanceType', sql.VarChar(40), data.CPI_ForceDefaultInterest_BalanceType);
    request.input('CPI_Idlink_DefaultInterest', sql.VarChar(40), data.CPI_Idlink_DefaultInterest);
    request.input('CPI_Idlink_InterestAdjCR', sql.VarChar(40), data.CPI_Idlink_InterestAdjCR);
    request.input('CPI_Idlink_InterestAdjDR', sql.VarChar(40), data.CPI_Idlink_InterestAdjDR);
    request.input('CPI_Idlink_ReprocessWaterfall', sql.VarChar(40), data.CPI_Idlink_ReprocessWaterfall);
    request.input('CPI_Trigger_DefaultInterest', sql.VarChar(100), data.CPI_Trigger_DefaultInterest);
    request.input('CPI_InterestFrequency', sql.VarChar(255), data.CPI_InterestFrequency);
    request.input('CPI_Offsetvalue', sql.Decimal(18, 2), data.CPI_Offsetvalue);
    request.input('CPI_OffsetThreshold', sql.Decimal(18, 2), data.CPI_OffsetThreshold);
    request.input('CPI_IsTransferAvailable', sql.VarChar(50), data.CPI_IsTransferAvailable);
    request.input('CPI_Idlink_Prepaid', sql.VarChar(40), data.CPI_Idlink_Prepaid);
    request.input('CPI_Idlink_Retention', sql.VarChar(40), data.CPI_Idlink_Retention);
    request.input('CPI_Idlink_Deposit', sql.VarChar(40), data.CPI_Idlink_Deposit);
    request.input('CPI_Idlink_Withdraw', sql.VarChar(40), data.CPI_Idlink_Withdraw);
    request.input('CPI_RedrawCalc', sql.VarChar(50), data.CPI_RedrawCalc);
    request.input('CPI_IncludeInBatchStatement', sql.VarChar(100), data.CPI_IncludeInBatchStatement || 'No');
    request.input('CPI_FacilityWaterfall', sql.VarChar(40), data.CPI_FacilityWaterfall);
    request.input('CPI_OffSystemBSB', sql.VarChar(20), data.CPI_OffSystemBSB);
    request.input('CPI_Idlink_RepaymentBpay', sql.VarChar(40), data.CPI_Idlink_RepaymentBpay);
    request.input('CPI_InterestRateDisplayRounding', sql.Int, data.CPI_InterestRateDisplayRounding || 2);
    request.input('CPI_StructuredPayment', sql.Bit, data.CPI_StructuredPayment);
    request.input('CPI_IsInterestFree', sql.Bit, data.CPI_IsInterestFree);
    request.input('CPI_FinancialYearPeriod', sql.VarChar(40), data.CPI_FinancialYearPeriod);
    request.input('CPI_IsRateApIAvailable', sql.NChar(50), data.CPI_IsRateApIAvailable);
    request.input('CPI_ProductClass', sql.VarChar(50), data.CPI_ProductClass);
    request.input('CPI_IORepaymentPercent', sql.TinyInt, data.CPI_IORepaymentPercent || 0);
    request.input('CPI_Idlink_CollectionXLK', sql.VarChar(40), data.CPI_Idlink_CollectionXLK);
    request.input('CPI_IsAssociarionSyncOff', sql.Bit, data.CPI_IsAssociarionSyncOff || false);
    request.input('CPI_ResetDefaultInterestAccruals', sql.Bit, data.CPI_ResetDefaultInterestAccruals);
    request.input('CPI_Idlink_DefaultInterestAdjCR', sql.VarChar(40), data.CPI_Idlink_DefaultInterestAdjCR);
    request.input('CPI_Idlink_DefaultInterestAdjDR', sql.VarChar(40), data.CPI_Idlink_DefaultInterestAdjDR);
    request.input('CPI_Auto_DefaultInterestAdj', sql.VarChar(5), data.CPI_Auto_DefaultInterestAdj);
    request.input('CPI_FloatingMarginAdj', sql.VarChar(5), data.CPI_FloatingMarginAdj);
    request.input('CPI_IsSMSF', sql.VarChar(5), data.CPI_IsSMSF);
    request.input('CPI_NoPrintEmail', sql.Bit, data.CPI_NoPrintEmail || false);
    request.input('CPI_StatementDecision', sql.Int, data.CPI_StatementDecision || 0);

    const query = `
      UPDATE ${TABLE_NAME} SET
        CPI_FeeApplicable = @CPI_FeeApplicable,
        CPI_ProductType = @CPI_ProductType,
        CPI_IsRedraw = @CPI_IsRedraw,
        CPI_xPmt_BalanceType = @CPI_xPmt_BalanceType,
        CPI_Auto_InterestAdj = @CPI_Auto_InterestAdj,
        CPI_Idlink_Xrr = @CPI_Idlink_Xrr,
        CPI_Idlink_Xdt = @CPI_Idlink_Xdt,
        CPI_Idlink_Frequency = @CPI_Idlink_Frequency,
        CPI_Interest_BalanceType = @CPI_Interest_BalanceType,
        CPI_DefaultInterest_BalanceType = @CPI_DefaultInterest_BalanceType,
        CPI_FromEmail = @CPI_FromEmail,
        CPI_EmailBody = @CPI_EmailBody,
        CPI_EmailSubject = @CPI_EmailSubject,
        CPI_Idlink_Xrrm = @CPI_Idlink_Xrrm,
        CPI_Idlink_Xrr_NoTran = @CPI_Idlink_Xrr_NoTran,
        CPI_IsMinRedraw = @CPI_IsMinRedraw,
        CPI_OffsetAvailable = @CPI_OffsetAvailable,
        CPI_DefaultInterestMargin = @CPI_DefaultInterestMargin,
        CPI_FeeAmount = @CPI_FeeAmount,
        CPI_NCCP = @CPI_NCCP,
        CPI_FeeTransactionTypeGUID = @CPI_FeeTransactionTypeGUID,
        CPI_Auto_AdminFee_check = @CPI_Auto_AdminFee_check,
        CPI_IdLink_Repayment = @CPI_IdLink_Repayment,
        CPI_IdLink_Interest = @CPI_IdLink_Interest,
        CPI_IdLink_InstalmentDue = @CPI_IdLink_InstalmentDue,
        CPI_Idlink_GstCharge = @CPI_Idlink_GstCharge,
        CPI_Idlink_GstPayment = @CPI_Idlink_GstPayment,
        CPI_FeeRate = @CPI_FeeRate,
        CPI_Auto_DishonourFeeCheck = @CPI_Auto_DishonourFeeCheck,
        CPI_BrandGUID = @CPI_BrandGUID,
        CPI_Description = @CPI_Description,
        CPI_Idlink_Offset = @CPI_Idlink_Offset,
        CPI_HigherRateFlag = @CPI_HigherRateFlag,
        CPI_EnableManualOverride = @CPI_EnableManualOverride,
        CPI_EvenORDailyMethod = @CPI_EvenORDailyMethod,
        CPI_DishonourFeeAmount = @CPI_DishonourFeeAmount,
        CPI_AdminFeeEvenCalc = @CPI_AdminFeeEvenCalc,
        CPI_UpdatePaymentAmount = @CPI_UpdatePaymentAmount,
        CPI_InterestChargemethod = @CPI_InterestChargemethod,
        CPI_RecalculatePayment = @CPI_RecalculatePayment,
        CPI_DefaultInterestCollection = @CPI_DefaultInterestCollection,
        CPI_MappedPandIProduct = @CPI_MappedPandIProduct,
        CPI_InternalName = @CPI_InternalName,
        CPI_BulkAdminFee = @CPI_BulkAdminFee,
        CPI_BulkAdminFeeTranGUID = @CPI_BulkAdminFeeTranGUID,
        CPI_PracFeePercentage = @CPI_PracFeePercentage,
        CPI_RedrawDailyLimit = @CPI_RedrawDailyLimit,
        CPI_Redrawfeeapplicable = @CPI_Redrawfeeapplicable,
        CPI_Redrawfeeamount = @CPI_Redrawfeeamount,
        CPI_PrepaymentLimit = @CPI_PrepaymentLimit,
        CPI_MinManualRedrawAmount = @CPI_MinManualRedrawAmount,
        CPI_xChange_BorrowerAccess = @CPI_xChange_BorrowerAccess,
        CPI_Idlink_Dishonour_Xtkm = @CPI_Idlink_Dishonour_Xtkm,
        CPI_Idlink_Admin_Xtkm = @CPI_Idlink_Admin_Xtkm,
        CPI_WelcomeLetterTask_Required = @CPI_WelcomeLetterTask_Required,
        CPI_MaturityDate_OverRide = @CPI_MaturityDate_OverRide,
        CPI_DefaultInterestChargeMethod = @CPI_DefaultInterestChargeMethod,
        CPI_ArrearsAgeing_BalanceType = @CPI_ArrearsAgeing_BalanceType,
        CPI_GraceDays = @CPI_GraceDays,
        CPI_SkipBankValidation = @CPI_SkipBankValidation,
        CPI_RateCategoryEnabled = @CPI_RateCategoryEnabled,
        CPI_UndrawnLineFeeMethod = @CPI_UndrawnLineFeeMethod,
        CPI_SkipEmailMobileValidation = @CPI_SkipEmailMobileValidation,
        CPI_WelcomeLetterTask_Days = @CPI_WelcomeLetterTask_Days,
        CPI_WelcomeLetterTask_ExecutionMethod = @CPI_WelcomeLetterTask_ExecutionMethod,
        CPI_ForceDefaultInterest_BalanceType = @CPI_ForceDefaultInterest_BalanceType,
        CPI_Idlink_DefaultInterest = @CPI_Idlink_DefaultInterest,
        CPI_Idlink_InterestAdjCR = @CPI_Idlink_InterestAdjCR,
        CPI_Idlink_InterestAdjDR = @CPI_Idlink_InterestAdjDR,
        CPI_Idlink_ReprocessWaterfall = @CPI_Idlink_ReprocessWaterfall,
        CPI_Trigger_DefaultInterest = @CPI_Trigger_DefaultInterest,
        CPI_InterestFrequency = @CPI_InterestFrequency,
        CPI_Offsetvalue = @CPI_Offsetvalue,
        CPI_OffsetThreshold = @CPI_OffsetThreshold,
        CPI_IsTransferAvailable = @CPI_IsTransferAvailable,
        CPI_Idlink_Prepaid = @CPI_Idlink_Prepaid,
        CPI_Idlink_Retention = @CPI_Idlink_Retention,
        CPI_Idlink_Deposit = @CPI_Idlink_Deposit,
        CPI_Idlink_Withdraw = @CPI_Idlink_Withdraw,
        CPI_RedrawCalc = @CPI_RedrawCalc,
        CPI_IncludeInBatchStatement = @CPI_IncludeInBatchStatement,
        CPI_FacilityWaterfall = @CPI_FacilityWaterfall,
        CPI_OffSystemBSB = @CPI_OffSystemBSB,
        CPI_Idlink_RepaymentBpay = @CPI_Idlink_RepaymentBpay,
        CPI_InterestRateDisplayRounding = @CPI_InterestRateDisplayRounding,
        CPI_StructuredPayment = @CPI_StructuredPayment,
        CPI_IsInterestFree = @CPI_IsInterestFree,
        CPI_FinancialYearPeriod = @CPI_FinancialYearPeriod,
        CPI_IsRateApIAvailable = @CPI_IsRateApIAvailable,
        CPI_ProductClass = @CPI_ProductClass,
        CPI_IORepaymentPercent = @CPI_IORepaymentPercent,
        CPI_Idlink_CollectionXLK = @CPI_Idlink_CollectionXLK,
        CPI_IsAssociarionSyncOff = @CPI_IsAssociarionSyncOff,
        CPI_ResetDefaultInterestAccruals = @CPI_ResetDefaultInterestAccruals,
        CPI_Idlink_DefaultInterestAdjCR = @CPI_Idlink_DefaultInterestAdjCR,
        CPI_Idlink_DefaultInterestAdjDR = @CPI_Idlink_DefaultInterestAdjDR,
        CPI_Auto_DefaultInterestAdj = @CPI_Auto_DefaultInterestAdj,
        CPI_FloatingMarginAdj = @CPI_FloatingMarginAdj,
        CPI_IsSMSF = @CPI_IsSMSF,
        CPI_NoPrintEmail = @CPI_NoPrintEmail,
        CPI_StatementDecision = @CPI_StatementDecision
      OUTPUT INSERTED.*
      WHERE CPI_IDLink_XRP = @CPI_IDLink_XRP
    `;

    const result = await request.query(query);
    return result.recordset[0] || null;
  },

  /**
   * Delete a product info record
   */
  async delete(idLinkXrp) {
    const pool = await getPool();
    const result = await pool.request()
      .input('idLinkXrp', sql.VarChar(40), idLinkXrp)
      .query(`DELETE FROM ${TABLE_NAME} OUTPUT DELETED.* WHERE CPI_IDLink_XRP = @idLinkXrp`);

    return result.recordset[0] || null;
  }
};

module.exports = ProductInfo;
