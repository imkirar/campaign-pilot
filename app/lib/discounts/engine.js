/**
 * Comprehensive Discount Engine
 * Handles all discount types and their calculations
 */

import { DISCOUNT_TYPES, DISCOUNT_SUBTYPES } from './types.js';

export class DiscountEngine {
  constructor() {
    this.discounts = new Map();
    this.customerSegments = new Map();
    this.usageTracking = new Map();
  }

  /**
   * Register a discount with the engine
   * @param {Object} discount - Discount configuration
   */
  registerDiscount(discount) {
    this.discounts.set(discount.id, {
      ...discount,
      registeredAt: new Date(),
      usageCount: 0,
      totalSavings: 0
    });
  }

  /**
   * Calculate applicable discounts for a cart
   * @param {Object} cart - Cart object
   * @param {Object} customer - Customer object
   * @returns {Array} Array of applicable discounts
   */
  calculateApplicableDiscounts(cart, customer) {
    const applicableDiscounts = [];
    const now = new Date();

    for (const [discountId, discount] of this.discounts) {
      // Check if discount is active
      if (!this.isDiscountActive(discount, now)) {
        continue;
      }

      // Check customer eligibility
      if (!this.isCustomerEligible(discount, customer)) {
        continue;
      }

      // Check usage limits
      if (!this.checkUsageLimits(discount, customer)) {
        continue;
      }

      // Calculate discount
      const discountResult = this.calculateDiscount(discount, cart, customer);
      if (discountResult.applicable) {
        applicableDiscounts.push({
          discountId,
          discount,
          result: discountResult
        });
      }
    }

    // Sort by discount amount (highest first)
    return applicableDiscounts.sort((a, b) => b.result.discountAmount - a.result.discountAmount);
  }

  /**
   * Check if discount is currently active
   * @param {Object} discount - Discount configuration
   * @param {Date} now - Current date
   * @returns {boolean} Whether discount is active
   */
  isDiscountActive(discount, now) {
    if (discount.startsAt && now < new Date(discount.startsAt)) {
      return false;
    }
    if (discount.endsAt && now > new Date(discount.endsAt)) {
      return false;
    }
    return true;
  }

  /**
   * Check if customer is eligible for discount
   * @param {Object} discount - Discount configuration
   * @param {Object} customer - Customer object
   * @returns {boolean} Whether customer is eligible
   */
  isCustomerEligible(discount, customer) {
    if (discount.customerSelection === 'all') {
      return true;
    }

    if (discount.customerSelection === 'specific') {
      if (!discount.customerTags || !customer.tags) {
        return false;
      }

      const requiredTags = discount.customerTags.split(',').map(tag => tag.trim());
      const customerTags = customer.tags || [];
      
      return requiredTags.some(tag => customerTags.includes(tag));
    }

    return true;
  }

  /**
   * Check usage limits for discount
   * @param {Object} discount - Discount configuration
   * @param {Object} customer - Customer object
   * @returns {boolean} Whether usage limits allow discount
   */
  checkUsageLimits(discount, customer) {
    // Check global usage limit
    if (discount.usageLimit && discount.usageCount >= discount.usageLimit) {
      return false;
    }

    // Check per-customer usage limit
    if (discount.appliesOncePerCustomer) {
      const customerUsageKey = `${discount.id}_${customer.id}`;
      if (this.usageTracking.has(customerUsageKey)) {
        return false;
      }
    }

    return true;
  }

  /**
   * Calculate discount based on type
   * @param {Object} discount - Discount configuration
   * @param {Object} cart - Cart object
   * @param {Object} customer - Customer object
   * @returns {Object} Discount calculation result
   */
  calculateDiscount(discount, cart, customer) {
    const cartTotal = this.getCartTotal(cart);
    const cartQuantity = this.getCartQuantity(cart);

    // Check minimum/maximum order value
    if (discount.minimumOrderValue && cartTotal < discount.minimumOrderValue) {
      return { applicable: false, reason: 'Minimum order value not met' };
    }
    if (discount.maximumOrderValue && cartTotal > discount.maximumOrderValue) {
      return { applicable: false, reason: 'Maximum order value exceeded' };
    }

    switch (discount.discountType) {
      case DISCOUNT_TYPES.QUANTITY:
        return this.calculateQuantityDiscount(discount, cart, customer);
      case DISCOUNT_TYPES.SPEND:
        return this.calculateSpendDiscount(discount, cart, customer);
      case DISCOUNT_TYPES.CUSTOMER_SEGMENT:
        return this.calculateCustomerSegmentDiscount(discount, cart, customer);
      case DISCOUNT_TYPES.TIME_BASED:
        return this.calculateTimeBasedDiscount(discount, cart, customer);
      case DISCOUNT_TYPES.SUBSCRIPTION:
        return this.calculateSubscriptionDiscount(discount, cart, customer);
      default:
        return { applicable: false, reason: 'Unknown discount type' };
    }
  }

  /**
   * Calculate quantity-based discounts
   */
  calculateQuantityDiscount(discount, cart, customer) {
    const cartQuantity = this.getCartQuantity(cart);
    const cartTotal = this.getCartTotal(cart);
    const tiers = discount.tiers || [];

    switch (discount.discountSubType) {
      case DISCOUNT_SUBTYPES.BUY_MORE_PAY_LESS:
        return this.calculateBuyMorePayLess(tiers, cartQuantity, cartTotal);
      case DISCOUNT_SUBTYPES.BUNDLE_PRICING:
        return this.calculateBundlePricing(tiers, cartQuantity, cartTotal);
      case DISCOUNT_SUBTYPES.BUY_X_GET_Y:
        return this.calculateBuyXGetY(tiers, cartQuantity, cartTotal);
      default:
        return this.calculateStandardQuantityDiscount(tiers, cartQuantity, cartTotal);
    }
  }

  calculateBuyMorePayLess(tiers, cartQuantity, cartTotal) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'quantity');
    if (!applicableTier) return { applicable: false };

    const discountPercentage = parseFloat(applicableTier.discountPercentage);
    const discountAmount = (cartTotal * discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      discountPercentage,
      tier: applicableTier,
      message: `${discountPercentage}% OFF (${applicableTier.quantity}+ items)`,
      type: 'percentage'
    };
  }

  calculateBundlePricing(tiers, cartQuantity, cartTotal) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'quantity');
    if (!applicableTier) return { applicable: false };

    const bundlePrice = parseFloat(applicableTier.bundlePrice);
    const originalPrice = parseFloat(applicableTier.originalPrice) || cartTotal;
    const discountAmount = originalPrice - bundlePrice;

    return {
      applicable: true,
      discountAmount,
      bundlePrice,
      originalPrice,
      tier: applicableTier,
      message: `${applicableTier.quantity} for $${bundlePrice} (Save $${discountAmount.toFixed(2)})`,
      type: 'fixed'
    };
  }

  calculateBuyXGetY(tiers, cartQuantity, cartTotal) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'buyQuantity');
    if (!applicableTier) return { applicable: false };

    const buyQuantity = parseInt(applicableTier.buyQuantity);
    const getQuantity = parseInt(applicableTier.getQuantity);
    const discountPercentage = parseFloat(applicableTier.discountPercentage);

    const eligibleSets = Math.floor(cartQuantity / buyQuantity);
    const freeItems = eligibleSets * getQuantity;
    const averageItemPrice = cartTotal / cartQuantity;
    const discountAmount = (freeItems * averageItemPrice * discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      freeItems,
      discountPercentage,
      tier: applicableTier,
      message: `Buy ${buyQuantity}, Get ${getQuantity} at ${discountPercentage}% off`,
      type: 'percentage'
    };
  }

  /**
   * Calculate spend-based discounts
   */
  calculateSpendDiscount(discount, cart, customer) {
    const cartTotal = this.getCartTotal(cart);
    const tiers = discount.tiers || [];

    switch (discount.discountSubType) {
      case DISCOUNT_SUBTYPES.CART_THRESHOLDS:
        return this.calculateCartThresholds(tiers, cartTotal);
      case DISCOUNT_SUBTYPES.FIXED_DOLLAR:
        return this.calculateFixedDollarDiscount(tiers, cartTotal);
      default:
        return this.calculateStandardSpendDiscount(tiers, cartTotal);
    }
  }

  calculateCartThresholds(tiers, cartTotal) {
    const applicableTier = this.findApplicableTier(tiers, cartTotal, 'spendAmount');
    if (!applicableTier) return { applicable: false };

    const discountPercentage = parseFloat(applicableTier.discountPercentage);
    const discountAmount = (cartTotal * discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      discountPercentage,
      tier: applicableTier,
      message: `${discountPercentage}% OFF orders over $${applicableTier.spendAmount}`,
      type: 'percentage'
    };
  }

  calculateFixedDollarDiscount(tiers, cartTotal) {
    const applicableTier = this.findApplicableTier(tiers, cartTotal, 'spendAmount');
    if (!applicableTier) return { applicable: false };

    const discountAmount = parseFloat(applicableTier.discountAmount);

    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `$${discountAmount} OFF orders over $${applicableTier.spendAmount}`,
      type: 'fixed'
    };
  }

  /**
   * Calculate customer segment-based discounts
   */
  calculateCustomerSegmentDiscount(discount, cart, customer) {
    const customerSegment = this.determineCustomerSegment(customer);
    if (!customerSegment) return { applicable: false };

    const segmentConfig = discount.customerSegmentConfig;
    if (!segmentConfig) return { applicable: false };

    switch (discount.discountSubType) {
      case DISCOUNT_SUBTYPES.MEMBERSHIP_LEVELS:
        return this.calculateMembershipDiscount(segmentConfig, customerSegment, cart);
      case DISCOUNT_SUBTYPES.FIRST_TIME_VS_RETURNING:
        return this.calculateCustomerTypeDiscount(segmentConfig, customer, cart);
      default:
        return { applicable: false };
    }
  }

  calculateMembershipDiscount(segmentConfig, customerSegment, cart) {
    const segmentDiscount = segmentConfig.segments?.find(s => s.name === customerSegment);
    if (!segmentDiscount) return { applicable: false };

    const cartTotal = this.getCartTotal(cart);
    const discountAmount = segmentDiscount.discountPercentage 
      ? (cartTotal * segmentDiscount.discountPercentage) / 100
      : segmentDiscount.discountAmount;

    return {
      applicable: true,
      discountAmount,
      customerSegment,
      tier: segmentDiscount,
      message: `${customerSegment} member: ${segmentDiscount.discountPercentage ? segmentDiscount.discountPercentage + '%' : '$' + segmentDiscount.discountAmount} OFF`,
      type: segmentDiscount.discountPercentage ? 'percentage' : 'fixed'
    };
  }

  calculateCustomerTypeDiscount(segmentConfig, customer, cart) {
    const customerType = customer.orderCount > 0 ? 'returning' : 'first_time';
    const discountConfig = segmentConfig.customerTypes?.[customerType];
    if (!discountConfig) return { applicable: false };

    const cartTotal = this.getCartTotal(cart);
    const discountAmount = (cartTotal * discountConfig.discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      customerType,
      tier: discountConfig,
      message: `${customerType.replace('_', ' ')} customer: ${discountConfig.discountPercentage}% OFF`,
      type: 'percentage'
    };
  }

  /**
   * Calculate time-based discounts
   */
  calculateTimeBasedDiscount(discount, cart, customer) {
    const now = new Date();
    const timeConfig = discount.timeBasedConfig;
    if (!timeConfig) return { applicable: false };

    switch (discount.discountSubType) {
      case DISCOUNT_SUBTYPES.EARLY_BIRD:
        return this.calculateEarlyBirdDiscount(timeConfig, now, cart);
      case DISCOUNT_SUBTYPES.SEASONAL:
        return this.calculateSeasonalDiscount(timeConfig, now, cart);
      default:
        return { applicable: false };
    }
  }

  calculateEarlyBirdDiscount(timeConfig, now, cart) {
    const endTime = new Date(timeConfig.endTime);
    if (now > endTime) return { applicable: false };

    const currentUsage = timeConfig.currentUsage || 0;
    const applicableTier = timeConfig.tiers?.find(tier => 
      currentUsage < tier.customerLimit
    );

    if (!applicableTier) return { applicable: false };

    const cartTotal = this.getCartTotal(cart);
    const discountAmount = (cartTotal * applicableTier.discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `Early bird: ${applicableTier.discountPercentage}% OFF (${applicableTier.customerLimit - currentUsage} spots left)`,
      type: 'percentage'
    };
  }

  calculateSeasonalDiscount(timeConfig, now, cart) {
    const applicableTier = timeConfig.tiers?.find(tier => {
      const startTime = new Date(tier.startTime);
      const endTime = new Date(tier.endTime);
      return now >= startTime && now <= endTime;
    });

    if (!applicableTier) return { applicable: false };

    const cartTotal = this.getCartTotal(cart);
    const discountAmount = (cartTotal * applicableTier.discountPercentage) / 100;

    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `Seasonal: ${applicableTier.discountPercentage}% OFF (${applicableTier.timePeriod})`,
      type: 'percentage'
    };
  }

  /**
   * Calculate subscription-based discounts
   */
  calculateSubscriptionDiscount(discount, cart, customer) {
    const subscriptionInfo = customer.subscription;
    if (!subscriptionInfo) return { applicable: false };

    const subscriptionConfig = discount.subscriptionConfig;
    if (!subscriptionConfig) return { applicable: false };

    switch (discount.discountSubType) {
      case DISCOUNT_SUBTYPES.LONGER_COMMITMENT:
        return this.calculateCommitmentDiscount(subscriptionConfig, subscriptionInfo, cart);
      case DISCOUNT_SUBTYPES.SUBSCRIPTION_QUANTITY:
        return this.calculateSubscriptionQuantityDiscount(subscriptionConfig, subscriptionInfo, cart);
      default:
        return { applicable: false };
    }
  }

  calculateCommitmentDiscount(subscriptionConfig, subscriptionInfo, cart) {
    const applicableTier = subscriptionConfig.tiers?.find(tier => 
      tier.commitmentPeriod === subscriptionInfo.commitmentPeriod
    );

    if (!applicableTier) return { applicable: false };

    const basePrice = subscriptionConfig.basePrice;
    const discountAmount = basePrice - applicableTier.discountedPrice;

    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `${subscriptionInfo.commitmentPeriod} commitment: Save $${discountAmount.toFixed(2)}/month`,
      type: 'fixed'
    };
  }

  calculateSubscriptionQuantityDiscount(subscriptionConfig, subscriptionInfo, cart) {
    const applicableTier = this.findApplicableTier(
      subscriptionConfig.tiers, 
      subscriptionInfo.quantity, 
      'subscriptionQuantity'
    );

    if (!applicableTier) return { applicable: false };

    const originalPrice = subscriptionConfig.basePrice * subscriptionInfo.quantity;
    const discountedPrice = applicableTier.unitPrice * subscriptionInfo.quantity;
    const discountAmount = originalPrice - discountedPrice;

    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `${subscriptionInfo.quantity} boxes: $${applicableTier.unitPrice} each (Save $${discountAmount.toFixed(2)})`,
      type: 'fixed'
    };
  }

  /**
   * Helper methods
   */
  findApplicableTier(tiers, value, field) {
    if (!tiers || tiers.length === 0) return null;

    const sortedTiers = tiers
      .filter(tier => tier[field] !== undefined)
      .sort((a, b) => parseFloat(a[field]) - parseFloat(b[field]));

    let applicableTier = null;
    for (const tier of sortedTiers) {
      if (value >= parseFloat(tier[field])) {
        applicableTier = tier;
      } else {
        break;
      }
    }

    return applicableTier;
  }

  getCartQuantity(cart) {
    return cart.lines?.reduce((sum, line) => sum + parseInt(line.quantity), 0) || 0;
  }

  getCartTotal(cart) {
    return parseFloat(cart.cost?.totalAmount?.amount || 0);
  }

  determineCustomerSegment(customer) {
    if (customer.tags?.includes('vip')) return 'platinum';
    if (customer.tags?.includes('premium')) return 'gold';
    if (customer.tags?.includes('member')) return 'silver';
    return null;
  }

  /**
   * Track discount usage
   * @param {string} discountId - Discount ID
   * @param {string} customerId - Customer ID
   * @param {number} discountAmount - Discount amount applied
   */
  trackUsage(discountId, customerId, discountAmount) {
    const discount = this.discounts.get(discountId);
    if (discount) {
      discount.usageCount++;
      discount.totalSavings += discountAmount;
      discount.lastUsedAt = new Date();
    }

    if (discount.appliesOncePerCustomer) {
      const customerUsageKey = `${discountId}_${customerId}`;
      this.usageTracking.set(customerUsageKey, {
        usedAt: new Date(),
        discountAmount
      });
    }
  }

  /**
   * Get discount analytics
   * @param {string} discountId - Discount ID
   * @returns {Object} Analytics data
   */
  getDiscountAnalytics(discountId) {
    const discount = this.discounts.get(discountId);
    if (!discount) return null;

    return {
      usageCount: discount.usageCount,
      totalSavings: discount.totalSavings,
      lastUsedAt: discount.lastUsedAt,
      registeredAt: discount.registeredAt,
      averageSavings: discount.usageCount > 0 ? discount.totalSavings / discount.usageCount : 0
    };
  }
}

// Export singleton instance
export const discountEngine = new DiscountEngine();
