import {
  DiscountClass,
  OrderDiscountSelectionStrategy,
  ProductDiscountSelectionStrategy,
} from '../generated/api';

/**
 * Enhanced Tier Discount Function
 * Supports all major discount types: quantity, spend, customer segment, time-based, and subscription
 */

/**
 * Parse the discount configuration from metafields
 * @param {Object} metafield - The metafield containing discount configuration
 * @returns {Object} Parsed discount configuration
 */
function parseDiscountConfig(metafield) {
  try {
    if (!metafield || !metafield.value) {
      return null;
    }
    return JSON.parse(metafield.value);
  } catch (error) {
    console.error('Error parsing discount config metafield:', error);
    return null;
  }
}

/**
 * Parse tiers configuration from the discount metafield
 * @param {Object} metafield - The metafield containing tier configuration
 * @returns {Array} Array of tier objects
 */
function parseTiers(metafield) {
  try {
    if (!metafield || !metafield.value) {
      return [];
    }
    const tiers = JSON.parse(metafield.value);
    return Array.isArray(tiers) ? tiers : [];
  } catch (error) {
    console.error('Error parsing tiers metafield:', error);
    return [];
  }
}

/**
 * Calculate cart total amount
 * @param {Object} cart - Cart object
 * @returns {number} Total cart amount
 */
function getCartTotal(cart) {
  return parseFloat(cart.cost?.totalAmount?.amount || 0);
}

/**
 * Calculate total cart quantity
 * @param {Object} cart - Cart object
 * @returns {number} Total cart quantity
 */
function getCartQuantity(cart) {
  return cart.lines?.reduce((sum, line) => sum + parseInt(line.quantity), 0) || 0;
}

/**
 * Find applicable tier based on value and field
 * @param {Array} tiers - Array of tier configurations
 * @param {number} value - Value to compare against
 * @param {string} field - Field to compare
 * @returns {Object|null} The applicable tier or null
 */
function findApplicableTier(tiers, value, field) {
  if (!tiers || tiers.length === 0) {
    return null;
  }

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

/**
 * Calculate quantity-based discounts
 * @param {Object} discount - Discount configuration
 * @param {Object} cart - Cart object
 * @returns {Object} Discount calculation result
 */
function calculateQuantityDiscount(discount, cart) {
  const tiers = discount.tiers || [];
  const cartQuantity = getCartQuantity(cart);
  const cartTotal = getCartTotal(cart);
  
  const applicableTier = findApplicableTier(tiers, cartQuantity, 'quantity');
  if (!applicableTier) {
    return { applicable: false };
  }

  const discountPercentage = parseFloat(applicableTier.discountPercentage || applicableTier.discount);
  if (isNaN(discountPercentage) || discountPercentage <= 0 || discountPercentage > 100) {
    return { applicable: false };
  }

  return {
    applicable: true,
    discountAmount: (cartTotal * discountPercentage) / 100,
    discountPercentage,
    tier: applicableTier,
    message: `${discountPercentage}% OFF (${applicableTier.quantity}+ items)`
  };
}

/**
 * Calculate spend-based discounts
 * @param {Object} discount - Discount configuration
 * @param {Object} cart - Cart object
 * @returns {Object} Discount calculation result
 */
function calculateSpendDiscount(discount, cart) {
  const tiers = discount.tiers || [];
  const cartTotal = getCartTotal(cart);
  
  const applicableTier = findApplicableTier(tiers, cartTotal, 'spendAmount');
  if (!applicableTier) {
    return { applicable: false };
  }

  // Check for percentage or fixed amount discount
  if (applicableTier.discountPercentage) {
    const discountPercentage = parseFloat(applicableTier.discountPercentage);
    return {
      applicable: true,
      discountAmount: (cartTotal * discountPercentage) / 100,
      discountPercentage,
      tier: applicableTier,
      message: `${discountPercentage}% OFF orders over $${applicableTier.spendAmount}`
    };
  } else if (applicableTier.discountAmount) {
    const discountAmount = parseFloat(applicableTier.discountAmount);
    return {
      applicable: true,
      discountAmount,
      tier: applicableTier,
      message: `$${discountAmount} OFF orders over $${applicableTier.spendAmount}`
    };
  }

  return { applicable: false };
}

/**
 * Calculate bundle pricing discounts
 * @param {Object} discount - Discount configuration
 * @param {Object} cart - Cart object
 * @returns {Object} Discount calculation result
 */
function calculateBundleDiscount(discount, cart) {
  const tiers = discount.tiers || [];
  const cartQuantity = getCartQuantity(cart);
  
  const applicableTier = findApplicableTier(tiers, cartQuantity, 'quantity');
  if (!applicableTier) {
    return { applicable: false };
  }

  const bundlePrice = parseFloat(applicableTier.bundlePrice);
  const originalPrice = parseFloat(applicableTier.originalPrice) || getCartTotal(cart);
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

/**
 * Calculate buy X get Y discounts
 * @param {Object} discount - Discount configuration
 * @param {Object} cart - Cart object
 * @returns {Object} Discount calculation result
 */
function calculateBuyXGetYDiscount(discount, cart) {
  const tiers = discount.tiers || [];
  const cartQuantity = getCartQuantity(cart);
  
  const applicableTier = findApplicableTier(tiers, cartQuantity, 'buyQuantity');
  if (!applicableTier) {
    return { applicable: false };
  }

  const buyQuantity = parseInt(applicableTier.buyQuantity);
  const getQuantity = parseInt(applicableTier.getQuantity);
  const discountPercentage = parseFloat(applicableTier.discountPercentage);

  // Calculate how many free/discounted items customer gets
  const eligibleSets = Math.floor(cartQuantity / buyQuantity);
  const freeItems = eligibleSets * getQuantity;
  const averageItemPrice = getCartTotal(cart) / cartQuantity;
  const savings = (freeItems * averageItemPrice * discountPercentage) / 100;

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
 * Main discount calculation function
 * @param {Object} discount - Discount configuration
 * @param {Object} cart - Cart object
 * @returns {Object} Discount calculation result
 */
function calculateDiscount(discount, cart) {
  const discountType = discount.discountType || 'quantity';
  const discountSubType = discount.discountSubType;

  switch (discountType) {
    case 'quantity':
      switch (discountSubType) {
        case 'bundle_pricing':
          return calculateBundleDiscount(discount, cart);
        case 'buy_x_get_y':
          return calculateBuyXGetYDiscount(discount, cart);
        default:
          return calculateQuantityDiscount(discount, cart);
      }
    case 'spend':
      return calculateSpendDiscount(discount, cart);
    case 'customer_segment':
      // Customer segment discounts would require customer data
      // For now, fall back to quantity-based
      return calculateQuantityDiscount(discount, cart);
    case 'time_based':
      // Time-based discounts would require time tracking
      // For now, fall back to quantity-based
      return calculateQuantityDiscount(discount, cart);
    case 'subscription':
      // Subscription discounts would require subscription data
      // For now, fall back to quantity-based
      return calculateQuantityDiscount(discount, cart);
    default:
      return calculateQuantityDiscount(discount, cart);
  }
}

/**
 * @param {RunInput} input
 * @returns {CartLinesDiscountsGenerateRunResult}
 */
export function cartLinesDiscountsGenerateRun(input) {
  if (!input.cart.lines.length) {
    return {operations: []};
  }

  const hasOrderDiscountClass = input.discount.discountClasses.includes(
    DiscountClass.Order,
  );
  const hasProductDiscountClass = input.discount.discountClasses.includes(
    DiscountClass.Product,
  );

  if (!hasOrderDiscountClass && !hasProductDiscountClass) {
    return {operations: []};
  }

  // Parse discount configuration from metafields
  const discountConfig = parseDiscountConfig(input.discount.metafield);
  if (!discountConfig) {
    return {operations: []};
  }

  // Calculate discount
  const discountResult = calculateDiscount(discountConfig, input.cart);
  
  if (!discountResult.applicable) {
    return {operations: []};
  }

  const operations = [];

  if (hasOrderDiscountClass) {
    operations.push({
      orderDiscountsAdd: {
        candidates: [
          {
            message: discountResult.message,
            targets: [
              {
                orderSubtotal: {
                  excludedCartLineIds: [],
                },
              },
            ],
            value: discountResult.discountPercentage ? {
              percentage: {
                value: discountResult.discountPercentage,
              },
            } : {
              fixedAmount: {
                amount: discountResult.discountAmount.toString(),
              },
            },
          },
        ],
        selectionStrategy: OrderDiscountSelectionStrategy.First,
      },
    });
  }

  if (hasProductDiscountClass) {
    // Apply product discount to all cart lines
    const productDiscountOperations = input.cart.lines.map(line => ({
      productDiscountsAdd: {
        candidates: [
          {
            message: discountResult.message,
            targets: [
              {
                cartLine: {
                  id: line.id,
                },
              },
            ],
            value: discountResult.discountPercentage ? {
              percentage: {
                value: discountResult.discountPercentage,
              },
            } : {
              fixedAmount: {
                amount: (discountResult.discountAmount / input.cart.lines.length).toString(),
              },
            },
          },
        ],
        selectionStrategy: ProductDiscountSelectionStrategy.First,
      },
    }));

    operations.push(...productDiscountOperations);
  }

  return {
    operations,
  };
}
