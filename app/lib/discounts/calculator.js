/**
 * Discount Calculation Engine
 * Handles all types of tier discount calculations
 */

import { DISCOUNT_TYPES, DISCOUNT_SUBTYPES } from './types.js';

export class DiscountCalculator {
  constructor(cart, customer, discount) {
    this.cart = cart;
    this.customer = customer;
    this.discount = discount;
  }

  /**
   * Main calculation method that routes to specific calculators
   */
  calculateDiscount() {
    const { discountType, discountSubType } = this.discount;
    
    switch (discountType) {
      case DISCOUNT_TYPES.QUANTITY:
        return this.calculateQuantityDiscount(discountSubType);
      case DISCOUNT_TYPES.SPEND:
        return this.calculateSpendDiscount(discountSubType);
      case DISCOUNT_TYPES.CUSTOMER_SEGMENT:
        return this.calculateCustomerSegmentDiscount(discountSubType);
      case DISCOUNT_TYPES.TIME_BASED:
        return this.calculateTimeBasedDiscount(discountSubType);
      case DISCOUNT_TYPES.SUBSCRIPTION:
        return this.calculateSubscriptionDiscount(discountSubType);
      default:
        return { applicable: false, reason: 'Unknown discount type' };
    }
  }

  /**
   * Quantity-based discount calculations
   */
  calculateQuantityDiscount(subType) {
    const cartQuantity = this.getCartQuantity();
    const tiers = this.discount.tiers || [];
    
    switch (subType) {
      case DISCOUNT_SUBTYPES.BUY_MORE_PAY_LESS:
        return this.calculateBuyMorePayLess(tiers, cartQuantity);
      case DISCOUNT_SUBTYPES.BUNDLE_PRICING:
        return this.calculateBundlePricing(tiers, cartQuantity);
      case DISCOUNT_SUBTYPES.BUY_X_GET_Y:
        return this.calculateBuyXGetY(tiers, cartQuantity);
      default:
        return this.calculateStandardQuantityDiscount(tiers, cartQuantity);
    }
  }

  calculateBuyMorePayLess(tiers, cartQuantity) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'quantity');
    if (!applicableTier) return { applicable: false };
    
    const discountPercentage = parseFloat(applicableTier.discountPercentage);
    const cartTotal = this.getCartTotal();
    
    return {
      applicable: true,
      discountAmount: (cartTotal * discountPercentage) / 100,
      discountPercentage,
      tier: applicableTier,
      message: `${discountPercentage}% OFF (${applicableTier.quantity}+ items)`
    };
  }

  calculateBundlePricing(tiers, cartQuantity) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'quantity');
    if (!applicableTier) return { applicable: false };
    
    const bundlePrice = parseFloat(applicableTier.bundlePrice);
    const originalPrice = parseFloat(applicableTier.originalPrice) || this.getCartTotal();
    const savings = originalPrice - bundlePrice;
    
    return {
      applicable: true,
      discountAmount: savings,
      bundlePrice,
      originalPrice,
      tier: applicableTier,
      message: `${applicableTier.quantity} for $${bundlePrice} (Save $${savings.toFixed(2)})`
    };
  }

  calculateBuyXGetY(tiers, cartQuantity) {
    const applicableTier = this.findApplicableTier(tiers, cartQuantity, 'buyQuantity');
    if (!applicableTier) return { applicable: false };
    
    const buyQuantity = parseInt(applicableTier.buyQuantity);
    const getQuantity = parseInt(applicableTier.getQuantity);
    const discountPercentage = parseFloat(applicableTier.discountPercentage);
    
    // Calculate how many free/discounted items customer gets
    const eligibleSets = Math.floor(cartQuantity / buyQuantity);
    const freeItems = eligibleSets * getQuantity;
    const itemPrice = this.getAverageItemPrice();
    const savings = (freeItems * itemPrice * discountPercentage) / 100;
    
    return {
      applicable: true,
      discountAmount: savings,
      freeItems,
      discountPercentage,
      tier: applicableTier,
      message: `Buy ${buyQuantity}, Get ${getQuantity} at ${discountPercentage}% off`
    };
  }

  /**
   * Spend-based discount calculations
   */
  calculateSpendDiscount(subType) {
    const cartTotal = this.getCartTotal();
    const tiers = this.discount.tiers || [];
    
    switch (subType) {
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
      message: `${discountPercentage}% OFF orders over $${applicableTier.spendAmount}`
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
      message: `$${discountAmount} OFF orders over $${applicableTier.spendAmount}`
    };
  }

  /**
   * Customer segment-based discount calculations
   */
  calculateCustomerSegmentDiscount(subType) {
    const customerSegment = this.determineCustomerSegment();
    if (!customerSegment) return { applicable: false };
    
    switch (subType) {
      case DISCOUNT_SUBTYPES.MEMBERSHIP_LEVELS:
        return this.calculateMembershipDiscount(customerSegment);
      case DISCOUNT_SUBTYPES.FIRST_TIME_VS_RETURNING:
        return this.calculateCustomerTypeDiscount(customerSegment);
      default:
        return { applicable: false };
    }
  }

  calculateMembershipDiscount(customerSegment) {
    const segmentConfig = this.discount.customerSegmentConfig;
    if (!segmentConfig) return { applicable: false };
    
    const segmentDiscount = segmentConfig.segments?.find(s => s.name === customerSegment);
    if (!segmentDiscount) return { applicable: false };
    
    const cartTotal = this.getCartTotal();
    const discountAmount = segmentDiscount.discountPercentage 
      ? (cartTotal * segmentDiscount.discountPercentage) / 100
      : segmentDiscount.discountAmount;
    
    return {
      applicable: true,
      discountAmount,
      customerSegment,
      tier: segmentDiscount,
      message: `${customerSegment} member: ${segmentDiscount.discountPercentage ? segmentDiscount.discountPercentage + '%' : '$' + segmentDiscount.discountAmount} OFF`
    };
  }

  calculateCustomerTypeDiscount(customerSegment) {
    const segmentConfig = this.discount.customerSegmentConfig;
    if (!segmentConfig) return { applicable: false };
    
    const customerType = this.customer?.orderCount > 0 ? 'returning' : 'first_time';
    const discountConfig = segmentConfig.customerTypes?.[customerType];
    if (!discountConfig) return { applicable: false };
    
    const cartTotal = this.getCartTotal();
    const discountAmount = (cartTotal * discountConfig.discountPercentage) / 100;
    
    return {
      applicable: true,
      discountAmount,
      customerType,
      tier: discountConfig,
      message: `${customerType.replace('_', ' ')} customer: ${discountConfig.discountPercentage}% OFF`
    };
  }

  /**
   * Time-based discount calculations
   */
  calculateTimeBasedDiscount(subType) {
    const now = new Date();
    
    switch (subType) {
      case DISCOUNT_SUBTYPES.EARLY_BIRD:
        return this.calculateEarlyBirdDiscount(now);
      case DISCOUNT_SUBTYPES.SEASONAL:
        return this.calculateSeasonalDiscount(now);
      default:
        return { applicable: false };
    }
  }

  calculateEarlyBirdDiscount(now) {
    const timeConfig = this.discount.timeBasedConfig;
    if (!timeConfig) return { applicable: false };
    
    // Check if still in early bird period
    const endTime = new Date(timeConfig.endTime);
    if (now > endTime) return { applicable: false };
    
    // Check customer limit (this would need to be tracked in database)
    const currentUsage = timeConfig.currentUsage || 0;
    const applicableTier = timeConfig.tiers?.find(tier => 
      currentUsage < tier.customerLimit
    );
    
    if (!applicableTier) return { applicable: false };
    
    const cartTotal = this.getCartTotal();
    const discountAmount = (cartTotal * applicableTier.discountPercentage) / 100;
    
    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `Early bird: ${applicableTier.discountPercentage}% OFF (${applicableTier.customerLimit - currentUsage} spots left)`
    };
  }

  calculateSeasonalDiscount(now) {
    const timeConfig = this.discount.timeBasedConfig;
    if (!timeConfig) return { applicable: false };
    
    const applicableTier = timeConfig.tiers?.find(tier => {
      const startTime = new Date(tier.startTime);
      const endTime = new Date(tier.endTime);
      return now >= startTime && now <= endTime;
    });
    
    if (!applicableTier) return { applicable: false };
    
    const cartTotal = this.getCartTotal();
    const discountAmount = (cartTotal * applicableTier.discountPercentage) / 100;
    
    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `Seasonal: ${applicableTier.discountPercentage}% OFF (${tier.timePeriod})`
    };
  }

  /**
   * Subscription-based discount calculations
   */
  calculateSubscriptionDiscount(subType) {
    const subscriptionInfo = this.getSubscriptionInfo();
    if (!subscriptionInfo) return { applicable: false };
    
    switch (subType) {
      case DISCOUNT_SUBTYPES.LONGER_COMMITMENT:
        return this.calculateCommitmentDiscount(subscriptionInfo);
      case DISCOUNT_SUBTYPES.SUBSCRIPTION_QUANTITY:
        return this.calculateSubscriptionQuantityDiscount(subscriptionInfo);
      default:
        return { applicable: false };
    }
  }

  calculateCommitmentDiscount(subscriptionInfo) {
    const subscriptionConfig = this.discount.subscriptionConfig;
    if (!subscriptionConfig) return { applicable: false };
    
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
      message: `${subscriptionInfo.commitmentPeriod} commitment: Save $${discountAmount.toFixed(2)}/month`
    };
  }

  calculateSubscriptionQuantityDiscount(subscriptionInfo) {
    const subscriptionConfig = this.discount.subscriptionConfig;
    if (!subscriptionConfig) return { applicable: false };
    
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
      message: `${subscriptionInfo.quantity} boxes: $${applicableTier.unitPrice} each (Save $${discountAmount.toFixed(2)})`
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

  getCartQuantity() {
    return this.cart.lines?.reduce((sum, line) => sum + parseInt(line.quantity), 0) || 0;
  }

  getCartTotal() {
    return this.cart.cost?.totalAmount?.amount || 0;
  }

  getAverageItemPrice() {
    const totalQuantity = this.getCartQuantity();
    const totalAmount = this.getCartTotal();
    return totalQuantity > 0 ? totalAmount / totalQuantity : 0;
  }

  determineCustomerSegment() {
    // This would integrate with customer data
    if (this.customer?.tags?.includes('vip')) return 'platinum';
    if (this.customer?.tags?.includes('premium')) return 'gold';
    if (this.customer?.tags?.includes('member')) return 'silver';
    return null;
  }

  getSubscriptionInfo() {
    // This would integrate with subscription data
    return this.customer?.subscription || null;
  }
}

export function calculateDiscount(cart, customer, discount) {
  const calculator = new DiscountCalculator(cart, customer, discount);
  return calculator.calculateDiscount();
}
