/**
 * Comprehensive Discount Examples
 * Shows how to configure all types of tier discounts
 */

export const DISCOUNT_EXAMPLES = {
  // 1. Quantity-Based Discounts
  quantity: {
    buy_more_pay_less: {
      title: "Buy More, Pay Less - Electronics",
      discountType: "quantity",
      discountSubType: "buy_more_pay_less",
      tiers: [
        { quantity: 1, discountPercentage: 0 },
        { quantity: 3, discountPercentage: 10 },
        { quantity: 5, discountPercentage: 15 },
        { quantity: 10, discountPercentage: 20 }
      ],
      description: "Encourage bulk purchases with increasing discounts"
    },
    
    bundle_pricing: {
      title: "Bundle Pricing - Beauty Products",
      discountType: "quantity",
      discountSubType: "bundle_pricing",
      tiers: [
        { quantity: 3, bundlePrice: 25, originalPrice: 30 },
        { quantity: 5, bundlePrice: 40, originalPrice: 50 },
        { quantity: 10, bundlePrice: 75, originalPrice: 100 }
      ],
      description: "Fixed bundle pricing for quantity purchases"
    },
    
    buy_x_get_y: {
      title: "Buy 2 Get 1 Free - Clothing",
      discountType: "quantity",
      discountSubType: "buy_x_get_y",
      tiers: [
        { buyQuantity: 2, getQuantity: 1, discountPercentage: 50 },
        { buyQuantity: 4, getQuantity: 2, discountPercentage: 50 },
        { buyQuantity: 6, getQuantity: 3, discountPercentage: 50 }
      ],
      description: "Buy X items, get Y items at discount"
    }
  },

  // 2. Spend-Based Discounts
  spend: {
    cart_thresholds: {
      title: "Cart Value Thresholds - General Store",
      discountType: "spend",
      discountSubType: "cart_thresholds",
      tiers: [
        { spendAmount: 50, discountPercentage: 5 },
        { spendAmount: 100, discountPercentage: 10 },
        { spendAmount: 200, discountPercentage: 15 },
        { spendAmount: 500, discountPercentage: 20 }
      ],
      description: "Percentage discounts based on cart value"
    },
    
    fixed_dollar: {
      title: "Fixed Dollar Discounts - Furniture",
      discountType: "spend",
      discountSubType: "fixed_dollar",
      tiers: [
        { spendAmount: 200, discountAmount: 20 },
        { spendAmount: 500, discountAmount: 50 },
        { spendAmount: 1000, discountAmount: 150 },
        { spendAmount: 2000, discountAmount: 400 }
      ],
      description: "Fixed dollar amounts off based on spend"
    }
  },

  // 3. Customer Segment-Based Discounts
  customer_segment: {
    membership_levels: {
      title: "VIP Membership Tiers",
      discountType: "customer_segment",
      discountSubType: "membership_levels",
      customerSegmentConfig: {
        segments: [
          { name: "silver", discountPercentage: 5, criteria: { orderCount: 5 } },
          { name: "gold", discountPercentage: 10, criteria: { orderCount: 15 } },
          { name: "platinum", discountPercentage: 15, criteria: { orderCount: 30 } }
        ]
      },
      customerTags: "member",
      description: "Different discounts based on membership level"
    },
    
    first_time_vs_returning: {
      title: "First-Time vs Returning Customer Discounts",
      discountType: "customer_segment",
      discountSubType: "first_time_vs_returning",
      customerSegmentConfig: {
        customerTypes: {
          first_time: { discountPercentage: 20 },
          returning: { discountPercentage: 10 }
        }
      },
      description: "Different discounts for new vs returning customers"
    }
  },

  // 4. Time-Based Discounts
  time_based: {
    early_bird: {
      title: "Early Bird Flash Sale",
      discountType: "time_based",
      discountSubType: "early_bird",
      timeBasedConfig: {
        endTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
        totalLimit: 1000,
        currentUsage: 0,
        tiers: [
          { customerLimit: 100, discountPercentage: 30 },
          { customerLimit: 300, discountPercentage: 20 },
          { customerLimit: 1000, discountPercentage: 10 }
        ]
      },
      description: "Limited-time early bird pricing with customer limits"
    },
    
    seasonal: {
      title: "Holiday Season Discounts",
      discountType: "time_based",
      discountSubType: "seasonal",
      timeBasedConfig: {
        tiers: [
          { 
            timePeriod: "Black Friday", 
            discountPercentage: 25,
            startTime: "2024-11-29T00:00:00Z",
            endTime: "2024-11-29T23:59:59Z"
          },
          { 
            timePeriod: "Cyber Monday", 
            discountPercentage: 20,
            startTime: "2024-12-02T00:00:00Z",
            endTime: "2024-12-02T23:59:59Z"
          },
          { 
            timePeriod: "Holiday Week", 
            discountPercentage: 15,
            startTime: "2024-12-23T00:00:00Z",
            endTime: "2024-12-30T23:59:59Z"
          }
        ]
      },
      description: "Different discounts for different time periods"
    }
  },

  // 5. Subscription-Based Discounts
  subscription: {
    longer_commitment: {
      title: "Commitment-Based SaaS Pricing",
      discountType: "subscription",
      discountSubType: "longer_commitment",
      subscriptionConfig: {
        basePrice: 29.99,
        billingCycle: "monthly",
        tiers: [
          { commitmentPeriod: "monthly", discountPercentage: 0 },
          { commitmentPeriod: "quarterly", discountPercentage: 10 },
          { commitmentPeriod: "yearly", discountPercentage: 20 }
        ]
      },
      description: "Longer commitments get better pricing"
    },
    
    subscription_quantity: {
      title: "Subscription Box Quantity Discounts",
      discountType: "subscription",
      discountSubType: "subscription_quantity",
      subscriptionConfig: {
        baseUnitPrice: 25,
        subscriptionType: "box",
        tiers: [
          { subscriptionQuantity: 1, unitPrice: 25 },
          { subscriptionQuantity: 2, unitPrice: 22 },
          { subscriptionQuantity: 3, unitPrice: 20 },
          { subscriptionQuantity: 5, unitPrice: 18 }
        ]
      },
      description: "More boxes = better per-unit pricing"
    }
  }
};

export const BUSINESS_USE_CASES = {
  "Boost Average Order Value": {
    description: "Increase cart value with spend-based discounts",
    recommendedTypes: ["spend"],
    examples: [
      "Cart value thresholds (5% off $100+)",
      "Fixed dollar discounts ($20 off $200+)",
      "Free shipping thresholds"
    ]
  },
  
  "Clear Inventory": {
    description: "Move slow-moving products with quantity discounts",
    recommendedTypes: ["quantity"],
    examples: [
      "Buy more, pay less per unit",
      "Bundle pricing (3 for $20)",
      "Buy X get Y free"
    ]
  },
  
  "Encourage Bulk Orders": {
    description: "Increase order quantities with tiered pricing",
    recommendedTypes: ["quantity"],
    examples: [
      "Progressive quantity discounts",
      "Wholesale pricing tiers",
      "Case quantity pricing"
    ]
  },
  
  "Build Customer Loyalty": {
    description: "Reward repeat customers with segment-based discounts",
    recommendedTypes: ["customer_segment"],
    examples: [
      "VIP membership tiers",
      "Loyalty program discounts",
      "Returning customer bonuses"
    ]
  },
  
  "Create Urgency": {
    description: "Drive immediate action with time-based discounts",
    recommendedTypes: ["time_based"],
    examples: [
      "Flash sales with customer limits",
      "Early bird pricing",
      "Seasonal promotions"
    ]
  },
  
  "Increase Subscription Value": {
    description: "Encourage longer commitments and higher quantities",
    recommendedTypes: ["subscription"],
    examples: [
      "Annual vs monthly pricing",
      "Multi-box subscriptions",
      "Commitment-based discounts"
    ]
  }
};

export function getExampleForType(discountType, subType) {
  return DISCOUNT_EXAMPLES[discountType]?.[subType] || null;
}

export function getUseCasesForType(discountType) {
  const useCases = [];
  for (const [useCase, config] of Object.entries(BUSINESS_USE_CASES)) {
    if (config.recommendedTypes.includes(discountType)) {
      useCases.push({ name: useCase, ...config });
    }
  }
  return useCases;
}

export function generateExampleConfig(discountType, subType, businessGoal) {
  const example = getExampleForType(discountType, subType);
  if (!example) return null;

  return {
    ...example,
    businessGoal,
    startsAt: new Date().toISOString(),
    endsAt: null,
    combinesWithOrder: false,
    combinesWithProduct: true,
    combinesWithShipping: false,
    usageLimit: null,
    appliesOncePerCustomer: false,
    customerSelection: "all",
    customerTags: null
  };
}
