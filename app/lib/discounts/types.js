/**
 * Comprehensive Discount Types Configuration
 * Supports all major tier discount strategies for e-commerce
 */

export const DISCOUNT_TYPES = {
  QUANTITY: 'quantity',
  SPEND: 'spend',
  CUSTOMER_SEGMENT: 'customer_segment',
  TIME_BASED: 'time_based',
  SUBSCRIPTION: 'subscription'
};

export const DISCOUNT_SUBTYPES = {
  // Quantity-based subtypes
  BUY_MORE_PAY_LESS: 'buy_more_pay_less',
  BUNDLE_PRICING: 'bundle_pricing',
  BUY_X_GET_Y: 'buy_x_get_y',
  
  // Spend-based subtypes
  CART_THRESHOLDS: 'cart_thresholds',
  FIXED_DOLLAR: 'fixed_dollar',
  
  // Customer segment subtypes
  MEMBERSHIP_LEVELS: 'membership_levels',
  FIRST_TIME_VS_RETURNING: 'first_time_vs_returning',
  
  // Time-based subtypes
  EARLY_BIRD: 'early_bird',
  SEASONAL: 'seasonal',
  
  // Subscription subtypes
  LONGER_COMMITMENT: 'longer_commitment',
  SUBSCRIPTION_QUANTITY: 'subscription_quantity'
};

export const DISCOUNT_TYPE_CONFIGS = {
  [DISCOUNT_TYPES.QUANTITY]: {
    name: 'Quantity-Based Discounts',
    description: 'Encourage customers to buy more units',
    subtypes: {
      [DISCOUNT_SUBTYPES.BUY_MORE_PAY_LESS]: {
        name: 'Buy More, Pay Less per Unit',
        description: 'Example: 1 item = $10, 3 items = $8 each, 5 items = $7 each',
        tierFields: ['quantity', 'discountPercentage'],
        additionalFields: ['unitPrice']
      },
      [DISCOUNT_SUBTYPES.BUNDLE_PRICING]: {
        name: 'Bundle Pricing',
        description: 'Example: 3 for $20 (instead of $10 each)',
        tierFields: ['quantity', 'bundlePrice'],
        additionalFields: ['originalPrice']
      },
      [DISCOUNT_SUBTYPES.BUY_X_GET_Y]: {
        name: 'Buy X, Get Y at Discount',
        description: 'Example: Buy 2, get the 3rd at 50% off',
        tierFields: ['buyQuantity', 'getQuantity', 'discountPercentage'],
        additionalFields: ['freeItem', 'discountOnItem']
      }
    }
  },
  
  [DISCOUNT_TYPES.SPEND]: {
    name: 'Spend-Based Discounts',
    description: 'Encourage customers to increase cart value',
    subtypes: {
      [DISCOUNT_SUBTYPES.CART_THRESHOLDS]: {
        name: 'Cart Value Thresholds',
        description: 'Example: Spend $50 → 10% off, Spend $100 → 20% off',
        tierFields: ['spendAmount', 'discountPercentage'],
        additionalFields: ['minimumOrderValue']
      },
      [DISCOUNT_SUBTYPES.FIXED_DOLLAR]: {
        name: 'Fixed Dollar Discounts',
        description: 'Example: Spend $75 → Get $10 off, Spend $150 → Get $30 off',
        tierFields: ['spendAmount', 'discountAmount'],
        additionalFields: ['minimumOrderValue']
      }
    }
  },
  
  [DISCOUNT_TYPES.CUSTOMER_SEGMENT]: {
    name: 'Customer Segment-Based Tiers',
    description: 'Different discounts based on customer type',
    subtypes: {
      [DISCOUNT_SUBTYPES.MEMBERSHIP_LEVELS]: {
        name: 'Membership Levels',
        description: 'Example: Silver = 5% off, Gold = 10% off, Platinum = 15% off',
        tierFields: ['segmentName', 'discountPercentage'],
        additionalFields: ['membershipCriteria', 'segmentTags']
      },
      [DISCOUNT_SUBTYPES.FIRST_TIME_VS_RETURNING]: {
        name: 'First-Time vs Returning Customers',
        description: 'Example: First order 20% off, Returning customers get tiered loyalty pricing',
        tierFields: ['customerType', 'discountPercentage'],
        additionalFields: ['orderCountThreshold', 'loyaltyTiers']
      }
    }
  },
  
  [DISCOUNT_TYPES.TIME_BASED]: {
    name: 'Time-Based Tier Discounts',
    description: 'Discounts that change over time',
    subtypes: {
      [DISCOUNT_SUBTYPES.EARLY_BIRD]: {
        name: 'Early Bird Tiers',
        description: 'Example: First 100 customers get 30% off, next 200 get 20% off',
        tierFields: ['customerLimit', 'discountPercentage'],
        additionalFields: ['timeWindow', 'totalLimit']
      },
      [DISCOUNT_SUBTYPES.SEASONAL]: {
        name: 'Seasonal/Limited Tiers',
        description: 'Example: Week 1 = 25% off, Week 2 = 15% off, Week 3 = 10% off',
        tierFields: ['timePeriod', 'discountPercentage'],
        additionalFields: ['startDate', 'endDate', 'timeIntervals']
      }
    }
  },
  
  [DISCOUNT_TYPES.SUBSCRIPTION]: {
    name: 'Subscription/Recurring Order Tier Discounts',
    description: 'Used in SaaS or subscription eCommerce',
    subtypes: {
      [DISCOUNT_SUBTYPES.LONGER_COMMITMENT]: {
        name: 'Longer Commitment = Bigger Discount',
        description: 'Example: Monthly = $10, Quarterly = $9/month, Yearly = $8/month',
        tierFields: ['commitmentPeriod', 'discountPercentage'],
        additionalFields: ['basePrice', 'billingCycle']
      },
      [DISCOUNT_SUBTYPES.SUBSCRIPTION_QUANTITY]: {
        name: 'Quantity in Subscription',
        description: 'Example: Subscribe to 1 box = $20, 2 boxes = $18 each, 3+ boxes = $15 each',
        tierFields: ['subscriptionQuantity', 'unitPrice'],
        additionalFields: ['subscriptionType', 'billingFrequency']
      }
    }
  }
};

export const DISCOUNT_VALIDATION_RULES = {
  [DISCOUNT_TYPES.QUANTITY]: {
    requiredFields: ['tiers'],
    tierValidation: {
      [DISCOUNT_SUBTYPES.BUY_MORE_PAY_LESS]: ['quantity', 'discountPercentage'],
      [DISCOUNT_SUBTYPES.BUNDLE_PRICING]: ['quantity', 'bundlePrice'],
      [DISCOUNT_SUBTYPES.BUY_X_GET_Y]: ['buyQuantity', 'getQuantity', 'discountPercentage']
    }
  },
  [DISCOUNT_TYPES.SPEND]: {
    requiredFields: ['tiers'],
    tierValidation: {
      [DISCOUNT_SUBTYPES.CART_THRESHOLDS]: ['spendAmount', 'discountPercentage'],
      [DISCOUNT_SUBTYPES.FIXED_DOLLAR]: ['spendAmount', 'discountAmount']
    }
  },
  [DISCOUNT_TYPES.CUSTOMER_SEGMENT]: {
    requiredFields: ['customerSegmentConfig'],
    segmentValidation: {
      [DISCOUNT_SUBTYPES.MEMBERSHIP_LEVELS]: ['segmentName', 'discountPercentage'],
      [DISCOUNT_SUBTYPES.FIRST_TIME_VS_RETURNING]: ['customerType', 'discountPercentage']
    }
  },
  [DISCOUNT_TYPES.TIME_BASED]: {
    requiredFields: ['timeBasedConfig'],
    timeValidation: {
      [DISCOUNT_SUBTYPES.EARLY_BIRD]: ['customerLimit', 'discountPercentage'],
      [DISCOUNT_SUBTYPES.SEASONAL]: ['timePeriod', 'discountPercentage']
    }
  },
  [DISCOUNT_TYPES.SUBSCRIPTION]: {
    requiredFields: ['subscriptionConfig'],
    subscriptionValidation: {
      [DISCOUNT_SUBTYPES.LONGER_COMMITMENT]: ['commitmentPeriod', 'discountPercentage'],
      [DISCOUNT_SUBTYPES.SUBSCRIPTION_QUANTITY]: ['subscriptionQuantity', 'unitPrice']
    }
  }
};

export const DISCOUNT_CALCULATION_METHODS = {
  [DISCOUNT_TYPES.QUANTITY]: {
    [DISCOUNT_SUBTYPES.BUY_MORE_PAY_LESS]: 'calculateQuantityDiscount',
    [DISCOUNT_SUBTYPES.BUNDLE_PRICING]: 'calculateBundleDiscount',
    [DISCOUNT_SUBTYPES.BUY_X_GET_Y]: 'calculateBuyXGetYDiscount'
  },
  [DISCOUNT_TYPES.SPEND]: {
    [DISCOUNT_SUBTYPES.CART_THRESHOLDS]: 'calculateSpendPercentageDiscount',
    [DISCOUNT_SUBTYPES.FIXED_DOLLAR]: 'calculateSpendFixedDiscount'
  },
  [DISCOUNT_TYPES.CUSTOMER_SEGMENT]: {
    [DISCOUNT_SUBTYPES.MEMBERSHIP_LEVELS]: 'calculateMembershipDiscount',
    [DISCOUNT_SUBTYPES.FIRST_TIME_VS_RETURNING]: 'calculateCustomerTypeDiscount'
  },
  [DISCOUNT_TYPES.TIME_BASED]: {
    [DISCOUNT_SUBTYPES.EARLY_BIRD]: 'calculateEarlyBirdDiscount',
    [DISCOUNT_SUBTYPES.SEASONAL]: 'calculateSeasonalDiscount'
  },
  [DISCOUNT_TYPES.SUBSCRIPTION]: {
    [DISCOUNT_SUBTYPES.LONGER_COMMITMENT]: 'calculateCommitmentDiscount',
    [DISCOUNT_SUBTYPES.SUBSCRIPTION_QUANTITY]: 'calculateSubscriptionQuantityDiscount'
  }
};

export function getDiscountTypeConfig(discountType, subType = null) {
  if (!DISCOUNT_TYPE_CONFIGS[discountType]) {
    return null;
  }
  
  if (subType && DISCOUNT_TYPE_CONFIGS[discountType].subtypes[subType]) {
    return DISCOUNT_TYPE_CONFIGS[discountType].subtypes[subType];
  }
  
  return DISCOUNT_TYPE_CONFIGS[discountType];
}

export function validateDiscountConfig(discountType, subType, config) {
  const rules = DISCOUNT_VALIDATION_RULES[discountType];
  if (!rules) return { valid: false, errors: ['Invalid discount type'] };
  
  const errors = [];
  
  // Check required fields
  rules.requiredFields.forEach(field => {
    if (!config[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  });
  
  // Check tier validation if applicable
  if (rules.tierValidation && subType && rules.tierValidation[subType]) {
    const tierFields = rules.tierValidation[subType];
    if (config.tiers && Array.isArray(config.tiers)) {
      config.tiers.forEach((tier, index) => {
        tierFields.forEach(field => {
          if (!tier[field]) {
            errors.push(`Tier ${index + 1} missing required field: ${field}`);
          }
        });
      });
    }
  }
  
  return {
    valid: errors.length === 0,
    errors
  };
}
