import {
  DeliveryDiscountSelectionStrategy,
  DiscountClass,
} from "../generated/api";

/**
  * @typedef {import("../generated/api").DeliveryInput} RunInput
  * @typedef {import("../generated/api").CartDeliveryOptionsDiscountsGenerateRunResult} CartDeliveryOptionsDiscountsGenerateRunResult
  */

/**
  * Parse the tiers configuration from the discount metafield
  * @param {Object} metafield - The metafield containing tier configuration
  * @returns {Array} Array of tier objects with quantity and discount percentage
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
  * Find the applicable tier based on cart quantity
  * @param {Array} tiers - Array of tier configurations
  * @param {number} cartQuantity - Total quantity in cart
  * @returns {Object|null} The applicable tier or null
  */
function findApplicableTier(tiers, cartQuantity) {
  if (!tiers || tiers.length === 0) {
    return null;
  }

  // Sort tiers by quantity (ascending) and find the highest applicable tier
  const sortedTiers = tiers
    .filter(tier => tier.quantity && tier.discount)
    .sort((a, b) => parseInt(a.quantity) - parseInt(b.quantity));

  let applicableTier = null;
  for (const tier of sortedTiers) {
    if (cartQuantity >= parseInt(tier.quantity)) {
      applicableTier = tier;
    } else {
      break;
    }
  }

  return applicableTier;
}

/**
  * @param {RunInput} input
  * @returns {CartDeliveryOptionsDiscountsGenerateRunResult}
  */
export function cartDeliveryOptionsDiscountsGenerateRun(input) {
  const firstDeliveryGroup = input.cart.deliveryGroups[0];
  if (!firstDeliveryGroup) {
    return {operations: []};
  }

  const hasShippingDiscountClass = input.discount.discountClasses.includes(
    DiscountClass.Shipping,
  );

  if (!hasShippingDiscountClass) {
    return {operations: []};
  }

  // Parse tiers from metafield
  const tiers = parseTiers(input.discount.metafield);
  
  // Calculate total cart quantity
  const totalQuantity = input.cart.lines.reduce((sum, line) => {
    return sum + parseInt(line.quantity);
  }, 0);

  // Find applicable tier
  const applicableTier = findApplicableTier(tiers, totalQuantity);
  
  if (!applicableTier) {
    return {operations: []};
  }

  const discountPercentage = parseFloat(applicableTier.discount);
  if (isNaN(discountPercentage) || discountPercentage <= 0 || discountPercentage > 100) {
    return {operations: []};
  }

  return {
    operations: [
      {
        deliveryDiscountsAdd: {
          candidates: [
            {
              message: `${discountPercentage}% OFF DELIVERY (${applicableTier.quantity}+ items)`,
              targets: [
                {
                  deliveryGroup: {
                    id: firstDeliveryGroup.id,
                  },
                },
              ],
              value: {
                percentage: {
                  value: discountPercentage,
                },
              },
            },
          ],
          selectionStrategy: DeliveryDiscountSelectionStrategy.All,
        },
      },
    ],
  };
}